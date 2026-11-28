import React, { useEffect } from 'react';
import { Alert, Button, StyleSheet, Text, View } from 'react-native';
import FiservSDKAPI from './FiservSDKAPI';
import { useState } from 'react';

import EMVCoQRData from "./EMVCoQR";
import parseProcessedPaymentMethods from "./JsonParser"

export default function App() {

  let [paymentMethods, setPaymentMethods] = useState([]);
  let [qrData, setQRData] = useState(null);
  let [qrScannedTime, setQRScannedTime] = useState([]);

  useEffect(() => {
    console.log("Métodos de pago actualizados:", paymentMethods);
  }, [paymentMethods]);

  useEffect(() => {
    console.log("setQRData:", qrData);
  }, [qrData]);

  useEffect(() => {
    // Configura la API al iniciar la aplicación
    async function configureApi() {
      try {
        console.log("App Starts here ********")
        await FiservSDKAPI.initializeCheckout()
          .then(response => {
            console.log(response); // Debería imprimir "test successful"
          }); // Aquí se instancia el SDK si es necesario

        // Cambia 'YOUR_API_KEY' y '123456789' por tus valores reales
        await FiservSDKAPI.setApiConfig(
          'validApiKey123',
          'DUNumber',
          'DUType', 
          'validClienId123',
          'walletId',
          'clientURL',
          'Environment'
        );
        console.log('API configurada correctamente en entorno LOCAL');
      } catch (error) {
        console.error('Error al configurar la API:', error.message);
      }
    }
    configureApi();
    //getPaymentMethods();
  }, []);

  const handleCheckout = async () => {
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
      const result = await FiservSDKAPI.startCheckoutActivity(paymentModelString);
      console.log(result)
      Alert.alert('Resultado del Pago', result);
    } catch (error) {
      console.log(error.message)
      Alert.alert('Error', error.message);
    }
  };

  const payWithFirstPaymentMethod = async () => {
    try {
      if (paymentMethods.length > 0) {
        let firstPaymentMethod = paymentMethods[0];
        console.log("MEDIO DE PAGO ",firstPaymentMethod);
        var qrId = qrData.acquirerInfo.acquirerQRId
        let result = await FiservSDKAPI.paymentConfirmProcessed(
          qrId,
          qrScannedTime,
          firstPaymentMethod.maskedCardNumber,
          firstPaymentMethod.cardType,
          firstPaymentMethod.issuerCode);   //Confirma el pago empleando los datos de dicho medio de pago. Los medios de pagos procesados por Fiserv son del tipo "C" -> Crédito.
        console.log(result);
      } else {
        console.error("There are no allowed payment methods");
        Alert.alert('Error', "There are no allowed payment methods");
      }
    } catch (error) {
      console.error(error.message);
      Alert.alert('Error', error.message);
    }
  };

  const getPaymentMethods = async () => {
    /*try {
      const result = await FiservSDKAPI.getPaymentMethods();
      console.log("json: ", result);
      setPaymentMethods(parseProcessedPaymentMethods(result).paymentMethods);
      console.log("object: ", JSON.stringify(parseProcessedPaymentMethods(result), null, 4));
    } catch (error) {
      console.error(error.message);
      Alert.alert('Error', error.message);
    }*/
  };

  const handleQR = async () => {
    try {
      const result = await FiservSDKAPI.decodeQRCodeJson(
        '0001101021240740013uy.com.urutec01122134525700120201003270000000000000000000000000009901141550020uy.com.urutec.fiserv01122115423000180211127700106165303858540558.005802UY5909FIRSTDATA622807081560068010120002115423006304140E'
      );

      console.log("QRContent", result);

      // Decodifica el string de QR a un objeto Json con el modelo de datos del QR EMV
      const newQrData = new EMVCoQRData(JSON.parse(result));
      setQRData(newQrData);

      // Obtén la fecha y hora
      const qrScannedTime = await FiservSDKAPI.getCurrentDateTime();
      setQRScannedTime(qrScannedTime);
      console.log("Scanned at date/time: ", qrScannedTime);

      // Verifica que paymentMethods sea un array antes de aplicar .map
      if (Array.isArray(paymentMethods)) {
        const currentIssuerCodes = paymentMethods.map(method => method.issuerCode); // Obtén la lista de issuerCodes
        // Filtra los métodos de pago aceptados por el comercio
        var qrId = newQrData.acquirerInfo.acquirerQRId
        var merchantRut = newQrData.commerceInfo.commerceRUT

        const filterAllowedPaymentMethodsResult = await FiservSDKAPI.filterAllowedPaymentMethods(
          qrId,
          merchantRut,
          qrScannedTime,
          currentIssuerCodes
        );
        console.log("Medios de pagos por un qr: ", filterAllowedPaymentMethodsResult);
        setPaymentMethods(parseProcessedPaymentMethods(filterAllowedPaymentMethodsResult).paymentMethods);

        console.log("Scanned at date/time: ", qrScannedTime);
        Alert.alert('Resultado del QR', result);
      } else {
        throw new Error('paymentMethods no es un array');
      }
    } catch (error) {
      console.error(error.message);
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text>Integración de Wallet QR Checkout</Text>
      <View style={{ height: 16 }} />
      <Button title="Iniciar Checkout" onPress={handleCheckout} />
      <View style={{ height: 16 }} />
      <Button
        title="Iniciar Pago sin UI"
        onPress={payWithFirstPaymentMethod}
        disabled={!qrData}
      />
      <View style={{ height: 16 }} />
      <Button title="Decodificar QR" onPress={handleQR} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
