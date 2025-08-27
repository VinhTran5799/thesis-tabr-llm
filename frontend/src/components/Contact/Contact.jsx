import { Container, Row, Col } from "react-bootstrap";
import { useState } from "react";

import ContactForm from "./ContactForm";
import loading from "../../assets/img/loading.png";
import safe from "../../assets/img/safe.png";
import danger from "../../assets/img/danger.png";

export default function Contact() {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Function to render content based on submission status
  function renderContent() {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center">
          <img
            src={loading}
            alt="loading"
            className="w-3/4 mb-4"
          />
          <p className="text-lg text-gray-700">Submitting your form...</p>
        </div>
      );
    }

    if (hasError) {
      return (
        <div className="flex flex-col items-center text-center">
          <img
            src={danger}
            alt="error logo"
            className="w-3/4 mb-4"
          />
          <h2 className="text-xl text-red-600 font-semibold">
            There was an error submitting your form. Please try again.
          </h2>
        </div>
      );
    }

    if (hasSubmitted) {
      return (
        <div className="flex flex-col items-center text-center">
          <img
            src={safe}
            alt="success logo"
            className="w-3/4 mb-4"
          />
          <h2 className="text-xl text-green-600 font-semibold">
            Thank you for your submission!
          </h2>
        </div>
      );
    }

    return <ContactForm {...{ setHasSubmitted, setHasError, setIsLoading }} />;
  }

  return (
    <Container id="contact-block" className="py-8 bg-gray-50">
      <Row className="mb-8">
        <Col md={6} className="px-4">
          <h1 className="text-3xl font-semibold text-gray-900 mb-6">Contact Us</h1>
          <p className="text-lg text-gray-700 leading-relaxed mb-6">
            We're happy to hear your thoughts on this AI-powered prehypertension prediction system. Please provide feedback, suggestions, or any inquiries. We value your input as we strive to improve this service.
          </p>
          <p className="text-lg text-gray-700 leading-relaxed">
            Your feedback helps us enhance the platform and make it more useful for everyone. If you encounter any issues or have any questions, feel free to reach out to us.
          </p>
        </Col>
        <Col md={6} className="px-4">
          {renderContent()}
        </Col>
      </Row>
    </Container>
  );
}