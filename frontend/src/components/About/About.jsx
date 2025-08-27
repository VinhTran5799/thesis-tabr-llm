import { Container, Row, Col } from 'react-bootstrap';
import prehypertensionImage from '../../assets/img/hypertension.jpg';  // Example image
import modelExplanationImage from '../../assets/img/model.png'; // Example image

export default function About() {
  return (
    <body className="bg-gray-100 text-gray-900">
      <Container id="about" className="px-4 py-8">
        {/* About Section Header */}
        <Row className="mb-6">
          <h1 className="text-3xl font-semibold text-center text-gray-900">About This Project</h1>
        </Row>

        {/* Project Introduction */}
        <Row className="mb-6">
          <p className="text-lg leading-relaxed">
            <span className="font-bold">Prehypertension Predictor</span> is an AI-powered system designed to help detect prehypertension in individuals. This project leverages cutting-edge technologies including <b>SHAP</b> for interpretability, <b>TVAE</b> for synthetic data generation, and <b>TabR</b> with <b>Large Language Models (LLMs)</b> for high-accuracy predictions from tabular data. Additionally, the integration of <b>Retrieval-Augmented Generation (RAG)</b> with professional healthcare data, <b>Redis</b> for caching, <b>FastAPI</b> for serving the model, and <b>MongoDB</b> for storing data ensures scalability and efficiency in real-time prediction.
          </p>
        </Row>

        {/* What is Prehypertension Section */}
        <Row className="mb-6">
          <Col sm={12} md={12}>
            <h2 className="text-2xl font-semibold mb-4">What is Prehypertension?</h2>
            <p className="text-lg leading-relaxed mb-4">
              <b>Prehypertension</b> is a condition where blood pressure levels are higher than normal but not high enough to be classified as hypertension. This stage is a precursor to hypertension and can increase the risk of heart disease, stroke, and kidney failure. Early detection and lifestyle modifications are crucial in preventing progression to hypertension.
            </p>
            <p className="text-lg leading-relaxed mb-4">
              The challenge is that prehypertension often has no obvious symptoms, making it difficult for individuals to detect on their own. Our system analyzes various health data such as blood pressure readings, BMI, age, and other risk factors using AI to predict the likelihood of prehypertension.
            </p>
          </Col>
          <Col sm={12} md={6}>
            <img
              src={prehypertensionImage}
              alt="Prehypertension Explanation"
              className="w-full h-auto rounded-lg shadow-lg"
            />
          </Col>
        </Row>

        {/* Our Solution Section */}
        <Row className="mb-6">
          <Col sm={12} md={12}>
            <h2 className="text-2xl font-semibold mb-4">Our Solution</h2>
            <p className="text-lg leading-relaxed mb-4">
              To address the challenges of detecting prehypertension, we've developed a robust AI-based platform powered by multiple technologies:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><b>SHAP (Shapley Additive Explanations):</b> Provides transparency and explainability in predictions, allowing users to understand why their health data leads to a particular result. SHAP helps healthcare professionals trust the model by offering insights into feature contributions and ensuring better interpretability.</li>
              <li><b>TVAE (Tabular Variational Autoencoders):</b> A generative model that synthesizes diverse and realistic medical data, addressing issues like data imbalance and privacy concerns by generating synthetic data for better model training.</li>
              <li><b>TabR with LLM:</b> Combines a retrieval-based deep learning model with large language models to make accurate predictions based on complex tabular datasets. This ensures reliable, personalized predictions, even with sparse data.</li>
              <li><b>RAG (Retrieval-Augmented Generation):</b> Our platform integrates a state-of-the-art RAG approach, using healthcare databases to retrieve relevant data and improve prediction accuracy. By fetching relevant past cases, this system can enhance the predictive power of the model and personalize the user’s predictions.</li>
            </ul>
            <p className="text-lg leading-relaxed mt-4">
              Our platform is a user-friendly web application built using <b>React</b> for the front end, <b>FastAPI</b> for fast, efficient API calls, and <b>Redis</b> for caching frequently accessed data. The backend is powered by <b>MongoDB</b> to store patient data securely and facilitate seamless scaling.
            </p>
          </Col>
          <Col sm={12} md={12}>
            <img
              src={modelExplanationImage}
              alt="AI Model Explanation"
              className="w-full h-auto rounded-lg shadow-lg"
            />
          </Col>
        </Row>

        {/* SHAP and Model Feature Explanation */}
        <Row className="mb-6">
          <h2 className="text-2xl font-semibold mb-4">How SHAP Works in Our System</h2>
          <p className="text-lg leading-relaxed mb-4">
            SHAP (Shapley Additive Explanations) helps to explain the output of machine learning models by showing the contribution of each feature towards the final prediction. In the context of prehypertension prediction, SHAP values help users understand which health indicators, such as age, BMI, and blood pressure readings, are most influential in determining their risk of prehypertension. This makes the model more transparent and interpretable, ensuring that predictions are understandable for both healthcare professionals and individuals.
          </p>
        </Row>

        {/* Recommendations and Closing */}
        <Row>
          <p className="text-lg leading-relaxed mb-4">
            <b>Disclaimer:</b> While we have taken great care to develop a high-performance model, we highly recommend that users consult with a healthcare professional for diagnosis and treatment. This system provides predictions based on available data, but a doctor's consultation remains vital for comprehensive medical advice.
          </p>
        </Row>
      </Container>
    </body>
  );
}