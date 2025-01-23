
export const environment = {
  production: false,
  currentEnv: 'Dev', // Default environment, overridden at runtime
  config: {
    Dev: {
      serviceapiUrl: 'https://dev-api-v1.eshipjet.site',
      erpapiurl: 'https://eshipjet-stg-erp-fjeya6gbdzaqczdp.francecentral-01.azurewebsites.net',
      scpapiurl: 'https://eshipjet-stg-scpn-byargfehdgdtf8f3.francecentral-01.azurewebsites.net',
      shippingLabelBaseUrl: 'https://eshipjetsatge.blob.core.windows.net/shipping-labels/',
      env:'dev',
      frontBaseUrl : "https://dev.eshipjet.site"
    },
    Demo: {
      serviceapiUrl: 'https://demo-api-v1.eshipjet.site',
      erpapiurl: 'https://eshipjet-demo-erp-f9hjghb6cdcwahf5.francecentral-01.azurewebsites.net',
      scpapiurl: 'https://eshipjet-demo-scpn-drb3g2b5etb0e8hz.francecentral-01.azurewebsites.net/',
      shippingLabelBaseUrl: 'https://eshipjetsatge.blob.core.windows.net/shipping-labels/',
      env:'demo',
      frontBaseUrl : "https://demo.eshipjet.site"
    },
    Local: {
      serviceapiUrl: 'http://localhost:3000',
      erpapiurl: 'http://localhost:3200',
      scpapiurl: 'http://localhost:5001',
      shippingLabelBaseUrl: 'https://eshipjetsatge.blob.core.windows.net/shipping-labels/',
      env:'local',
      frontBaseUrl : "http://localhost:4200"
    },
    
  },
  get serviceapiUrl() {
    return this.config[this.currentEnv].serviceapiUrl;
  },
  get erpapiurl() {
    return this.config[this.currentEnv].erpapiurl;
  },
  get scpapiurl() {
    return this.config[this.currentEnv].scpapiurl;
  },
  get shippingLabelBaseUrl() {
    return this.config[this.currentEnv].shippingLabelBaseUrl;
  },
  get env() {
    return this.config[this.currentEnv].env;
  },
  get frontBaseUrl() {
    return this.config[this.currentEnv].frontBaseUrl;
  },
};

