import asyncio
from openai import pydantic_function_tool
from time import time
from usingopenai import chat_stream
from db import get_chat_messages, add_chat_messages
from assistants.tools import ExtractStructuredDataTool
from assistants.prompts import MAIN_SYSTEM_PROMPT, RAG_SYSTEM_PROMPT,RAG_SYSTEM_PROMPT_SHAP
from utils.sse_stream import SSEStream
from joblib import load
import pandas as pd
import json
import numpy as np
import re
import shap
import matplotlib.pyplot as plt
import base64
import matplotlib
import io
matplotlib.use('Agg')

class RAGAssistant:
    def __init__(self, chat_id, rdb, history_size=4, max_tool_calls=3):
        
        self.chat_id = chat_id
        self.rdb = rdb
        self.sse_stream = None
        self.main_system_message = {'role': 'system', 'content': MAIN_SYSTEM_PROMPT}
        self.rag_system_message = {'role': 'system', 'content': RAG_SYSTEM_PROMPT}
        self.rag_system_SHAP = {'role': 'system', 'content': RAG_SYSTEM_PROMPT_SHAP}
        self.tools_schema = [pydantic_function_tool(ExtractStructuredDataTool)]
        self.history_size = history_size
        self.max_tool_calls = max_tool_calls

    async def _generate_chat_response(self, system_message, chat_messages, base64_image=None, **kwargs):
         messages = [system_message, *chat_messages]
         async with chat_stream(messages=messages, **kwargs) as stream:
            image_sent = False
            image_sent = False

            async for event in stream:
                if event.type == 'content.delta':
                    data = {
                        "type": "text",
                        "content": event.delta
                    }
                    await self.sse_stream.send(json.dumps(data))

            # Send image after text
            if base64_image and not image_sent:
                image_sent = True
                image_data = {
                    "type": "image",
                    "content": f"data:image/png;base64,{base64_image}"
                }
                await self.sse_stream.send(json.dumps(image_data))
            final_completion = await stream.get_final_completion()
            assistant_message = final_completion.choices[0].message
            return assistant_message
    async def _generate_chat_response_with_out_response(self, system_message, chat_messages, **kwargs):
         messages = [system_message, *chat_messages]
         async with chat_stream(messages=messages, **kwargs) as stream:
            async for event in stream:
                if event.type == 'content.delta':
                    response = event.delta
            final_completion = await stream.get_final_completion()
            assistant_message = final_completion.choices[0].message
            return assistant_message,response
    async def _handle_tool_calls(self, tool_calls, chat_messages):
        for tool_call in tool_calls[:self.max_tool_calls]:
            # There is only one tool in our RAGAssistant, the QueryKnowledgeBaseTool
            kb_tool = tool_call.function.parsed_arguments
            kb_result = await kb_tool(self.rdb)
            chat_messages.append(
                {'role': 'tool', 'tool_call_id': tool_call.id, 'content': kb_result}
            )
        result,response = await self._generate_chat_response_with_out_response(
            system_message=self.rag_system_message,
            chat_messages=chat_messages,
        )
        tool_response = await self.extract_json_and_content(result.content)
        base64_image,y_pred,y_pred_proba = await self.handle_prediction(tool_response,response)
        print(y_pred,y_pred_proba)
        new_chat_messages = [{'role': 'system', 'content': RAG_SYSTEM_PROMPT_SHAP}]
        new_chat_messages.append({
            "role": "user",
            "content": [
                { 
                    "type": "text", 
                    "text": f"Prediction: The model predicts a risk of prehypertension as {'present' if y_pred[0] == 1 else 'absent'} with a probability of {y_pred_proba[0][0]* 100 if y_pred[0] == 0 else y_pred_proba[0][1]* 100 :.2f}%. Please explain this prediction." 
                },
                { 
                    "type": "text", 
                    "text": "Based on the provided features, explain the SHAP values in the context of prehypertension risk. Include insights into which features had the most influence on the prediction and provide actionable suggestions." 
                },
                { 
                    "type": "text", 
                    "text": """
                Offer personalized diet and lifestyle recommendations based on the user's input. 
                - If the user has high fat intake, suggest reducing it to improve heart health.
                - If the user is consuming high sugar or refined carbohydrates, recommend reducing these to prevent blood sugar spikes.
                - For individuals with high waist circumference or weight, suggest exercises like walking, swimming, or aerobic activity.
                - If family history of hypertension is reported, emphasize regular monitoring of blood pressure and the importance of a low-sodium diet.
                - If stress levels are high, suggest mindfulness practices such as meditation or yoga.
                ETC..
                Provide specific advice based on these parameters to help manage or prevent prehypertension.
            """ 
                },
                
                {
                    "type": "image_url",
                    "image_url": {"url": f"data:image/png;base64,{base64_image}"},
                },
            ]
        })
        final_response = await self._generate_chat_response(
            system_message=self.rag_system_SHAP,
            chat_messages=new_chat_messages,
            base64_image=base64_image,
        )
        return final_response
    
    async def handle_prediction(self, tool_response,response):
        model = load("model_1.joblib")
        
        ## Preprocess the data_input
        data_pred = tool_response['json']
        df = pd.DataFrame([data_pred])
        ## To do check if number columns too low
        #if (len(df.columns) < 0):
        data_transformed,data_raw = await self.transform_data(df)
        y_pred = model.predict(data_transformed)
        y_pred_proba = model.predict_proba(data_transformed)
        print(y_pred,y_pred_proba)
        base64_image = await self.using_SHAP(model,data_raw,data_transformed)
        return base64_image,y_pred,y_pred_proba

    async def using_SHAP(self, model,df_raw,df_transformed):
        
        explainer = await self.load_shap_explainer(model)
        shap_values = explainer(df_transformed)
        
        explanation = shap.Explanation(
            values=shap_values[0],
            data=df_transformed.iloc[0].values,
            feature_names=df_raw.columns,
            display_data = df_raw.iloc[0].values,
        )
        shap.plots.waterfall(explanation, max_display=10)
        base64_image = await self.plot_to_base64(plt)
        plt.close()
        return base64_image
            #     lime_explanation_base64 = plot_to_base64(plt.gcf())
    #     plt.close()

    async def transform_data(self, df_raw):
        transform_bundle = load("transformers_and_columns.pkl")
        scalers = transform_bundle["scalers"]           # dict: {col: fitted StandardScaler}
        encoders = transform_bundle["encoders"]         # dict: {col: fitted LabelEncoder}
        num_imp = transform_bundle["num_imputers"]           # dict: {col: fitted SimpleImputer (mean)}
        cat_imp = transform_bundle["cat_imputers"]           # dict: {col: fitted SimpleImputer (most_frequent)}
        num_features = transform_bundle["num_features"] # list of numeric feature names
        cat_features = transform_bundle["cat_features"]
        def get_life_stage(age):
            if age < 35:
                return 0  # Young age stage
            elif age < 65:
                return 1  # Middle age stage
            else:
                return 2  # Older age stage
        # Preprocess 'AGE' column
        df_raw['AGE'] = df_raw['AGE'].apply(get_life_stage)
        if 'AGE' in num_features:
            num_features.remove('AGE')

        if 'AGE' not in cat_features:
            cat_features.append('AGE')# list of categorical feature names
        all_columns = transform_bundle["columns"]       # list of all feature names
        df = pd.DataFrame(columns=all_columns) # keep only the columns we need
            
        for col in all_columns:
            df[col] = df_raw[col] if col in df_raw else np.nan
        for col in num_features:
            df[col] = num_imp[col].transform(df[[col]]).ravel()
        for col in cat_features:
            df[col] = cat_imp[col].transform(df[[col]]).ravel()

        data_raw = df.copy()    
        for col in num_features:
            df[col] = scalers[col].transform(df[[col]]).ravel()
        for col in cat_features:
            df[col] = df[col].astype("int16")
            df[col] = encoders[col].transform(df[col])

        data_transformed = df[all_columns]
        return data_transformed,data_raw
    async def extract_json_and_content(self, response_text):
    # Extract JSON block using regex
        json_match = re.search(r'```json\s*(\{.*?\})\s*```', response_text, re.DOTALL)
        
        extracted_json = {}
        if json_match:
            json_str = json_match.group(1)
            try:
                extracted_json = json.loads(json_str)
            except json.JSONDecodeError:
                raise ValueError("Invalid JSON block in response.")
        else:
            raise ValueError("No JSON block found in the response.")

        # Remove JSON block to get the remaining content
        content = re.sub(r'```json\s*\{.*?\}\s*```', '', response_text, flags=re.DOTALL).strip()

        return {"json": extracted_json, "content": content}
    async def load_shap_explainer(self,model):
        return shap.TreeExplainer(model)
    async def plot_to_base64(self,fig):
        buf = io.BytesIO()
        plt.savefig(buf, format='png')
        buf.seek(0)
        return base64.b64encode(buf.getvalue()).decode('utf-8')  # Convert to base64
    async def _run_conversation_step(self, message):
        user_db_message = {'role': 'user', 'content': message, 'created': int(time())}
        chat_messages = await get_chat_messages(self.rdb, self.chat_id, last_n=self.history_size)
        chat_messages.append({'role': 'user', 'content': message})
        assistant_message = await self._generate_chat_response(
            system_message=self.main_system_message,
            chat_messages=chat_messages,
            tools=self.tools_schema
        )
        tool_calls = assistant_message.tool_calls

        if tool_calls:
            chat_messages.append(assistant_message)

            assistant_message = await self._handle_tool_calls(tool_calls, chat_messages)

            # assistant_db_message={}
            ##remove when done
            assistant_db_message = {
                'role': 'assistant',
                'content': assistant_message.content,
                'tool_calls': [
                    {'name': tc.function.name, 'arguments': tc.function.arguments} for tc in tool_calls
                ],
                'created': int(time())
            }
        else:
            assistant_db_message = {
                'role': 'assistant',
                'content': assistant_message.content,
                'tool_calls': [
                    
                ],
                'created': int(time())
            }
        await add_chat_messages(self.rdb, self.chat_id, [user_db_message, assistant_db_message])

    async def _handle_conversation_task(self, message):
        try:
            await self._run_conversation_step(message)
        except Exception as e:
            # TODO: Improve error handling (send SSE message to client)
            print(f'Error: {str(e)}')
        finally:
            await self.sse_stream.close()

    def run(self, message):
        self.sse_stream = SSEStream()
        asyncio.create_task(self._handle_conversation_task(message))
        return self.sse_stream
