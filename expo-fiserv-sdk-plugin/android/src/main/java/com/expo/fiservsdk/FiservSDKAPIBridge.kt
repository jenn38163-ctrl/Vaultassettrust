package com.anonymous.WalletSDKRN

import android.content.Intent
import com.facebook.react.bridge.*
import androidx.compose.ui.graphics.Color
import com.applica.wallet_qr_module.FiservSDKAPI
import com.applica.wallet_qr_module.configs.Environment
import com.applica.wallet_qr_module.configs.ServiceConfig
import com.applica.wallet_qr_module.configs.CheckoutServiceConfig
import com.applica.wallet_qr_module.configs.ResultPaymentListener
import com.applica.wallet_qr_module.domain.services.PaymentServiceListener
import com.applica.wallet_qr_module.domain.model.PaymentResult
import com.applica.wallet_qr_module.domain.services.PaymentServiceManager
import com.applica.wallet_qr_module.configs.error.ErrorInfo

class FiservSDKAPIBridge(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    private val appContext: ReactApplicationContext = reactContext

    @ReactMethod
    fun initializeCheckout() {
        FiservSDKAPI.initialize(appContext)
        /*FiservSDKAPI.setConfig(
            moduleColors = ModuleColors(
                primary = Color(0xFF008000)
            ),
            moduleDrawableResources = ModuleDrawableResources(logo = R.drawable.ic_logo_demo),
            moduleStringResources = ModuleStringResources(
                scannerQrPlaceholderScreen = ScannerQrScreenStringResources(title = R.string.scanner_title)
            )
        )*/
    }

    @ReactMethod
    fun setApiConfig(
        apiKey: String,
        documentNumber: String, 
        documentType: String, 
        clientId: String, 
        walletId: String,
        walletIdURLParam:String, 
        environment: String, 
        promise: Promise
    ) {
        try {
            // Configuración del environment con soporte para LOCAL
            val env =  Environment.valueOf(environment)

            val serviceConfig = ServiceConfig(apiKey = apiKey, clientId = clientId, documentNumber = documentNumber, documentType = documentType, walletId = walletId, walletIdURLParam = walletIdURLParam, environment = env)
            val checkoutServiceConfig = CheckoutServiceConfig(serviceConfig)
            FiservSDKAPI.setApiConfig(checkoutServiceConfig)

            promise.resolve("Configuration set successfully")
        } catch (e: Exception) {
            promise.reject("CONFIG_ERROR", "Failed to set API config", e)
        }
    }

    @ReactMethod
    fun startCheckoutActivity(
        paymentCheckoutJsonString: String, 
        promise: Promise
    ) {
        try {
     
            // Verificar que currentActivity no sea nulo
            val activity = currentActivity
            if (activity == null) {
                promise.reject("ACTIVITY_ERROR", "Current activity is null")
                return
            }
    
            // Configurar el listener para los resultados del pago
             val resultPaymentListener = object : ResultPaymentListener {
                override fun onPaymentSuccess(paymentResult: PaymentResult) {
                    promise.resolve("Pago aprobado!: $paymentResult")
                }

                override fun onPaymentPending(paymentResult: PaymentResult) {
                    promise.resolve("Pago pendiente!: $paymentResult")
                }

                override fun onPaymentFailure(paymentResult: PaymentResult) {
                    promise.resolve("Pago rechazado!: $paymentResult")
                }


                override fun onPaymentCancel() {
                    promise.resolve("El usuario canceló el flujo de pago.")
                }

                override fun onError(errorInfo: ErrorInfo, qrId: String) {
                    promise.reject("PAYMENT_ERROR", "Un error ocurrio con el pago: ${errorInfo.reason}")
                }
            }
    
            // Iniciar el flujo de pago como Activity
            FiservSDKAPI.startCheckout(
                context = activity.applicationContext,
                paymentCheckoutJsonString = paymentCheckoutJsonString,
                resultPaymentListener = resultPaymentListener
            )
    
        } catch (e: Exception) {
            promise.reject("CHECKOUT_ERROR", "Failed to start checkout activity: ${e.message.toString()}", e)
        }
    }

    @ReactMethod
    fun paymentConfirm(
        qrId: String,
        qrScannedTime:String,
        cardHolder: String,
        cardNumber: String,
        cardType: String,
        issuerCode: String,
        dueDate: String,
        cardCvv: String,
        promise: Promise
    ) {
        try {
            FiservSDKAPI.getPaymentServiceManager().paymentConfirm(
                qrId = qrId,
                cardNumber = cardNumber,
                dueDate = dueDate,
                cardCvv = cardCvv,
                cardHolder = cardHolder,
                cardType = cardType,
                issuerCode = issuerCode,
                qrScannedTime = qrScannedTime,
                resultPaymentListener = object : ResultPaymentListener {
                    override fun onPaymentSuccess(paymentResult: PaymentResult) {
                        promise.resolve("OK Success:\n $paymentResult")
                    }

                    override fun onPaymentPending(paymentResult: PaymentResult) {
                        promise.resolve("OK Pending:\n $paymentResult")
                    }

                    override fun onPaymentFailure(paymentResult: PaymentResult) {
                        promise.resolve("OK Failure:\n $paymentResult")
                    }

                    override fun onPaymentCancel() {
                    }

                    override fun onError(errorInfo: ErrorInfo, qrId: String) {
                        promise.reject("CHECKOUT_ERROR", "Failed to call payment confirm service: ${errorInfo.reason}")
                    }
                }
            )
        }catch (e: Exception) {
            promise.reject("CHECKOUT_ERROR", "Failed to call payment confirm service: ${e.message.toString()}", e)
        }
    }

    @ReactMethod
    fun paymentConfirmProcessed(
        qrId: String,
        qrScannedTime: String,
        cardNumberM: String,
        cardType: String,
        issuerCode: String,
        promise: Promise
    ){
        try{
            FiservSDKAPI.getPaymentServiceManager().paymentConfirm(
                qrId = qrId,
                qrScannedTime = qrScannedTime,
                cardNumberM = cardNumberM,
                cardType = cardType,
                issuerCode = issuerCode,
                resultPaymentListener = object : ResultPaymentListener {
                    override fun onPaymentSuccess(paymentResult: PaymentResult) {
                        promise.resolve("OK Success:\n $paymentResult")
                    }

                    override fun onPaymentPending(paymentResult: PaymentResult) {
                        promise.resolve("OK Pending:\n $paymentResult")
                    }

                    override fun onPaymentFailure(paymentResult: PaymentResult) {
                        promise.resolve("OK Failure:\n $paymentResult")
                    }

                    override fun onPaymentCancel() {
                    }

                    override fun onError(errorInfo: ErrorInfo, qrId: String) {
                        promise.reject("CHECKOUT_ERROR", "Failed to call payment confirm service: ${errorInfo.reason}")
                    }
                }
            )
        }catch (e: Exception) {
            promise.reject("CHECKOUT_ERROR", "Failed to call payment confirm service: ${e.message.toString()}", e)
        }
    }

    @ReactMethod
    fun getPaymentMethods(promise: Promise) {
        try {
            FiservSDKAPI.getPaymentServiceManager().getPaymentMethods(listener = object :
                PaymentServiceListener<String> {
                override fun onSuccess(response: String) {
                    promise.resolve(response)
                }

                override fun onFailure(error: String) {
                    promise.reject("CHECKOUT_ERROR", "Failed to call Payment methods service: $error")
                }
            })
        }catch (e: Exception) {
            promise.reject("CHECKOUT_ERROR", "Failed to call Payment methods service ${e.message.toString()}", e)
        }
    }

    /*@ReactMethod
    fun getPaymentMethodsWithFilters(
        binsWhiteList: List<String>,
        binsBlackList: List<String>, 
        promise: Promise
    ) {
        try {
            paymentServiceManager.getPaymentMethodsWithFilters(
                binsWhiteList = binsWhiteList,
                binsBlackList = binsBlackList,
                listener = object : PaymentServiceListener<String> {
                    override fun onSuccess(response: String) {
                        promise.resolve("Payment methods filtered: $response")
                    }

                    override fun onFailure(error: String) {
                        promise.reject("CHECKOUT_ERROR", "Failed to call Payment methods filtered service: $error")
                    }
            })
        }catch (e: Exception) {
            promise.reject("CHECKOUT_ERROR", "Failed to call Payment methods filtered service ${e.message.toString()}", e)
        }
    }*/

    @ReactMethod
    fun filterAllowedPaymentMethods(
        qrId: String,
        merchantRut: String,
        qrScannedTime: String,
        issuerCodeList: ReadableArray,
        promise: Promise
    ) {
        try {
            val issuerList = mutableListOf<String>()
            for (i in 0 until issuerCodeList.size()) {
                issuerList.add(issuerCodeList.getString(i) ?: "")
            }
            FiservSDKAPI.getPaymentServiceManager().filterAllowedPaymentMethods(
                qrId = qrId,
                merchantRut = merchantRut,
                qrScannedTime = qrScannedTime,
                issuerCodeList = issuerList,
                listener = object : PaymentServiceListener<String> {
                    override fun onSuccess(response: String) {
                        promise.resolve(response)
                    }

                    override fun onFailure(error: String) {
                        promise.reject("CHECKOUT_ERROR", "Failed to call Payment methods accepted by merchant service: $error")
                    }
                }
            )
        }catch (e: Exception) {
            promise.reject("CHECKOUT_ERROR", "Failed to call Payment methods accepted by merchant service ${e.message.toString()}", e)
        }
    }

   /* @ReactMethod
    fun filterAllowedPaymentMethods(
        qrId: String,
        merchantRut: String,
        qrScannedTime: String,
        issuerCodeList: List<String>,
        binsWhiteList: List<String>,
        binsBlackList: List<String>,
        promise: Promise
    ){
        try {
            paymentServiceManager.filterAllowedPaymentMethodsWithFilters(
                qrId = qrId,
                merchantRut = merchantRut,
                qrScannedTime = qrScannedTime,
                issuerCodeList = issuerCodeList,
                binsWhiteList = binsWhiteList,
                binsBlackList = binsBlackList,
                listener = object : PaymentServiceListener<String> {
                    override fun onSuccess(response: String) {
                        promise.resolve("Payment methods filtered and accepted by merchant: $response")
                    }

                    override fun onFailure(error: String) {
                        promise.reject("CHECKOUT_ERROR", "Failed to call Payment methods filtered and accepted by merchant service: $error")
                    }
                }
            )
        }catch (e: Exception) {
            promise.reject("CHECKOUT_ERROR", "Failed to call Payment methods filtered and accepted by merchant service ${e.message.toString()}", e)
        }
    }*/

    @ReactMethod
    fun getCurrentDateTime(promise: Promise) {
        val currentDateTime = FiservSDKAPI.getCurrentDateTime()
        promise.resolve(currentDateTime)
    }

    @ReactMethod
    fun decodeQRCodeJson(qrCode: String, promise: Promise) {
        val qrResult = FiservSDKAPI.decodeQRCodeJson(qrCode = qrCode) 
        promise.resolve(qrResult) 
    }

    override fun getName(): String {
        return "FiservSDKAPIBridge"
    }
}
