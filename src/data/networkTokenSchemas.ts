export const networkTokenSchemas: Record<string, { endpoint: string; method: string; request?: any; response: any }> = {
  token_lifecycle: {
    endpoint: "/network-tokens/v1/tokens/{tokenReferenceId}",
    method: "PATCH",
    request: {
      operation: "SUSPEND",
      updateReason: {
        causedBy: "CARDHOLDER",
        reasonCode: "FRAUD",
        reason: "Lost/stolen device"
      },
      cardBrand: "VI"
    },
    response: {
      status: "SUCCESS"
    }
  },
  token_detail: {
    endpoint: "/network-tokens/v1/tokens/{tokenReferenceId}",
    method: "GET",
    response: {
      tokenReferenceId: "8a7f87f68cef0334018cef506da80002",
      cardBrand: "VI",
      status: "ACTIVE"
    }
  },
  push_notification: {
    endpoint: "/network-tokens/v1/tokens/notification",
    method: "POST",
    request: {
      notification: {
        card: {
          alias: "4567",
          expiryDate: { month: "09", year: "20" },
          cardMetaData: { cardType: "Credit" }
        },
        token: {
          tokenReferenceId: "5001a9f027e5629d11e3949a0800a",
          expiryDate: { month: "09", year: "20" },
          tokenStatus: "ACTIVE"
        },
        transactionInfo: {
          clientRequestId: "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        },
        eventType: "PROVISION_TOKEN_EVENT"
      }
    },
    response: {
      code: "201",
      message: "Success"
    }
  },
  provision_token_status: {
    endpoint: "/network-tokens/v1/tokens/{provisionRequestId}/status",
    method: "GET",
    response: {
      status: "TOKENIZATION_COMPLETED",
      tokenReferenceId: "8a7f87f68cef0334018cef506da80002",
      tspName: "VI"
    }
  },
  get_card: {
    endpoint: "/network-tokens/v1/tokens/{tokenReferenceId}/card",
    method: "GET",
    response: {
      card: {
        cardNumber: "base64_encoded_enc_pan_string",
        expiryDate: { month: "09", year: "20" }
      },
      token: {
        tokenReferenceId: "8a7f87f68cef0334018cef506da80002",
        cardBrand: "VI",
        status: "ACTIVE"
      }
    }
  },
  encryption_key: {
    endpoint: "/network-tokens/v1/tokens/keys",
    method: "GET",
    response: {
      status: {
        keyId: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
        status: "ACTIVE",
        expireDate: "2024-02-01T10:46:14.087458148",
        publicKey: "base64_enc_string"
      }
    }
  },
  cryptogram: {
    endpoint: "/network-tokens/v1/tokens/{tokenReferenceId}/cryptogram",
    method: "POST",
    request: {
      transactionType: "ECOM",
      cardBrand: "VI",
      merchantInfo: {
        merchantId: "54234509",
        merchantName: "Microsoft LLC."
      },
      purchaseInfo: {
        amount: 20.1,
        currencyCode: "USD"
      }
    },
    response: {
      token: {
        tokenReferenceId: "5001a9f027e5629d11e3949a0800a",
        expiryDate: { month: "09", year: "20" }
      },
      crypto: {
        cryptogram: "5001a9f027e5629d11e3949a0800a",
        expire: "2022-10-07T13:44:45.385Z",
        type: "DSRP",
        eci: "12345"
      }
    }
  }
};
