# expo-fiserv-sdk-plugin

Este es un plugin local de React Native que incluye:
- Bridge nativo Android (.aar, clases, etc.)
- Bridge nativo iOS (framework, clases, etc.)
- Bridge JS (wrapper para React Native)

## Instalación local en tu app

1. Ejecuta el siguiente comando para generar las carpetas nativas 
   ```sh
   npx expo prebuild
   ```

2. Copia y pega en tu proyecto la carpeta /expo-fiserv-sdk-plugin

3. Agrega la dependencia en el package.json de tu app:
```json
   "dependencies": {
     "expo-fiserv-sdk-plugin": "file:./expo-fiserv-sdk-plugin"
   }
   ```
4. Ejecuta:
   ```sh
   npm install
   # o
   yarn install
   ```

---

## Integración Android

¡La integración es automática!

---

## Uso en JavaScript

Importa el bridge y usa sus métodos directamente:

```js
import FiservSDKAPIBridge from 'expo-fiserv-sdk-plugin';

export default function App() {
  useEffect(() => {
    FiservSDKAPIBridge.initializeCheckout();

    async function configureApi() {
      try {
        console.log("App Starts here ********")

        // Cambia 'YOUR_API_KEY' y '123456789' por tus valores reales
        await FiservSDKAPIBridge.setApiConfig(
          'validApiKey123',
           'DUNumber', 
           'DUType', 
           'validClienId123', 
           'walletId', 
           'clientURL', 
           'Environment'
        );
        console.log('API configurada correctamente en entorno');
      } catch (error) {
        //console.error('Error al configurar la API:', error.message);
      }
    }
    configureApi();
  }, []);

  const startSDKPayment = async () => {
    const paymentModel = {

      availablePaymentMethods: [
        {
          cardNumber: '5254221573360512',
          expDate: '0826',
          cardHolder: 'John Doe',
          cvv: '123',
          cardType: 'C',
          brandCode: 1,
          issuerCode: '0052'
        }
      ],
      addProcessCards: true
    };

    try {
      // Inicia el flujo de pago como Activity
      console.log("Will start paymentFlow")
      const paymentModelString = JSON.stringify(paymentModel);
      console.log(paymentModelString)
      const result = await FiservSDKAPIBridge.startCheckoutActivity(paymentModelString);
      console.log(result)
      //Alert.alert('Resultado del Pago', result);
    } catch (error) {
      //console.log(error.message)
      //Alert.alert('Error', error.message);
    }
  };


```

---

## Notas

---
