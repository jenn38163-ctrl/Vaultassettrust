import PaymentMethod from "./PaymentMethod.js";

class ProcessedPaymentMethod {
  constructor({
      message = null,
      paymentMethods = []
  } = {}) {
      this.message = message;
      this.paymentMethods = paymentMethods.map(method => new PaymentMethod(method));
  }
}

export default ProcessedPaymentMethod;

// Ejemplo de uso
const processedPayment = new ProcessedPaymentMethod({
  message: null,
  paymentMethods: [
      {
          message: null,
          cardholder: "NOMBRE TARJETA",
          maskedCardNumber: "1234000000001234",
          issuerCode: "52",
          brandCode: 1,
          cardType:"C",
          brandDescription: "MASTERCARD",
          productCode: 1,
          productDescription: "MASTERCARD REGIONAL"
      }
  ]
});

console.log(JSON.stringify(processedPayment, null, 4));

  