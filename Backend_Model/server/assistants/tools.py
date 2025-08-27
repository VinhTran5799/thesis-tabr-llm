from pydantic import BaseModel, Field
from db import search_vector_db
import json
from usingopenai import chat_stream, get_embedding
from assistants.prompts import MAIN_SYSTEM_PROMPT, RAG_SYSTEM_PROMPT
class ExtractStructuredDataTool(BaseModel):
    
    query_input: str = Field(description='Natural language or structured user input containing personal health and lifestyle information relevant to prehypertension prediction.')
    async def __call__(self,rdb):
        
        with open("features.json", "r", encoding="utf-8") as f:
            feature_schema = json.load(f)
        # Define the instruction prompt for feature extraction
        return f"""
            You are a clinical assistant extracting features for prehypertension risk prediction.

            Based on the user's input below, extract the following features in JSON format "Variable":Answer, For example: "AGE:20, HE_ALT:25" with answer only in numbers.
            {json.dumps(feature_schema, indent=2)}

            User input:
            \"\"\"
            {self.query_input}
            \"\"\"

            Only return valid JSON with the extracted values filled in. If there is no value for a feature, dont return that feature.
            """
        # print(prompt)
        # messages_to_send = {[
        #     {'role': 'system', 'content': RAG_SYSTEM_PROMPT},
        #     {'role': 'user', 'content': prompt}
        # ]}
        # async with chat_stream(messages=messages_to_send) as stream:

        #     final_completion = await stream.get_final_completion()
        #     text_response = final_completion.choices[0].message
        #     return text_response

        # text_response = response.choices[0].message.content
        # # try:
        # #     extracted_features = json.loads(text_response)
        # # except json.JSONDecodeError:
        # #     raise ValueError("Failed to parse JSON from OpenAI response.")
        # print(extracted_features)
        # return extracted_features

        # query_vector = await get_embedding(self.query_input)
        # chunks = await search_vector_db(rdb, query_vector)
        # formatted_sources = [f"SOURCE: {c['doc_name']}\n\"\"\"\n{c['text']}\n\"\"\"" for c in chunks]
        # return f"\n\n---\n\n".join(formatted_sources) + f"\n\n---"
