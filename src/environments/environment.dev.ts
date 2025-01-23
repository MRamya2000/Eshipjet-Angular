
export const environment = {
  production: false,
  currentEnv: 'Dev', // Default environment, overridden at runtime
  config: {
    aws: {
      serviceapiUrl: 'https://eshipjet-stg-srvn-breabmhkhehcedd5.francecentral-01.azurewebsites.net',
      erpapiurl: 'https://eshipjet-stg-erp-fjeya6gbdzaqczdp.francecentral-01.azurewebsites.net',
      scpapiurl: 'https://eshipjet-stg-scpn-byargfehdgdtf8f3.francecentral-01.azurewebsites.net',
      shippingLabelBaseUrl: 'https://eshipjetsatge.blob.core.windows.net/shipping-labels/',
      baseurl : "https://eshipjet-stg-srvn-breabmhkhehcedd5.francecentral-01.azurewebsites.net"
    },
    Dev: {
      serviceapiUrl: 'https://dev-api-v1.eshipjet.site',
      erpapiurl: 'https://eshipjet-stg-erp-fjeya6gbdzaqczdp.francecentral-01.azurewebsites.net',
      scpapiurl: 'https://eshipjet-stg-scpn-byargfehdgdtf8f3.francecentral-01.azurewebsites.net',
      shippingLabelBaseUrl: 'https://eshipjetsatge.blob.core.windows.net/shipping-labels/',
      env:'dev'
    },
    Demo: {
      serviceapiUrl: 'https://eshipjet.site',
      erpapiurl: 'https://eshipjet-demo-erp-f9hjghb6cdcwahf5.francecentral-01.azurewebsites.net',
      scpapiurl: 'http://scop-carrier-dev.eba-mggdse4v.us-east-1.elasticbeanstalk.com',
      shippingLabelBaseUrl: 'https://eshipjetsatge.blob.core.windows.net/shipping-labels/',
      env:'demo'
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
};

