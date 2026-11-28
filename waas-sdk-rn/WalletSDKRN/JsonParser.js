import ProcessedPaymentMethod from "./ProcessedPaymentMethod";
import PaymentMethod from "./PaymentMethod";

export default function parseProcessedPaymentMethods(jsonString) {
    try {
        const parsedObject = JSON.parse(jsonString);

        if (!parsedObject || typeof parsedObject !== "object") {
            throw new Error("El JSON no contiene un objeto válido.");
        }

        const paymentMethodsArray = Array.isArray(parsedObject.paymentMethods)
            ? parsedObject.paymentMethods.map(pm => new PaymentMethod(pm))
            : [];

        return new ProcessedPaymentMethod({
            message: parsedObject.message ?? null,
            paymentMethods: paymentMethodsArray
        });
    } catch (error) {
        console.error("Error al parsear JSON:", error.message);
        return null;
    }
}



// Ejemplo de uso:
//const jsonData = '[{"message":"Aprobado","cardholder":"Juan Pérez","maskeCardNumber":"**** **** **** 1234","issuerCode":"123","brandCode":1,"brandDescription":"Visa","productCode":101,"productDescription":"Crédito"}]';

//const processedPayments = parseProcessedPaymentMethods(jsonData);
//console.log(processedPayments);
  