export const allDataSchemas: Record<string, { endpoint: string; method: string; request?: any; response: any }> = {
  add_account_widget: {
    endpoint: "/alldata",
    method: "POST",
    request: {
      pg: "addAccount",
      sessionToken: "sample_session_token",
      return_url: "https://partner.com/return",
      error_url: "https://partner.com/error"
    },
    response: {
      url: "https://partner.com/return?FILoginAcctId=123&AcctId=456,789"
    }
  },
  alert_resolution_widget: {
    endpoint: "/alldata",
    method: "POST",
    request: {
      pg: "resolveAlert",
      sessionToken: "sample_session_token",
      return_url: "https://partner.com/return",
      error_url: "https://partner.com/error",
      login_acct_id: "123"
    },
    response: {
      url: "https://partner.com/return?action=Submit"
    }
  },
  instant_verification: {
    endpoint: "/cashedgerws/verifynow/verify/v3",
    method: "POST",
    request: {
      VerifyNowAccountRequest: [
        {
          requestId: "VerifyNow",
          Profile: [
            {
              namePrefix: "Mr",
              Firstname: "KARAOne",
              Lastname: "demoone",
              middleName: " ",
              nameSuffix: "Jr",
              email: "samstestone@mail.com",
              userId: "demoone"
            }
          ],
          profileDetails: [
            {
              ssn: "987612300",
              Address: [
                {
                  addressLine1: "7958 SKIMMER RD",
                  city: "SAN FRANCISCO",
                  state: "CA",
                  zipCode: "56987",
                  addressCode: "Home"
                }
              ],
              phoneNumber: "8087531231"
            }
          ]
        }
      ]
    },
    response: {
      VerifyNowAccountResponse: [
        {
          requestId: "VerifyNow",
          status: "SUCCESS"
        }
      ]
    }
  },
  signature_international: {
    endpoint: "/signature/v1/domains",
    method: "GET",
    response: {
      domains: [
        "Party Data Management",
        "Current Account",
        "Deposit & Savings",
        "Loan & Origination",
        "Payment Order",
        "Cards",
        "Customer Position",
        "Teller Transactions",
        "Host & Shared Services"
      ]
    }
  }
};
