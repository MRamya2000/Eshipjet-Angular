export const environment = {
  production: false,
  currentEnv: 'Dev', // Default environment, overridden at runtime
  config: {
    Dev1: {
      serviceapiUrl: 'http://scop-node-dev.eba-dx3xmiqp.us-east-1.elasticbeanstalk.com',
      erpapiurl: 'https://eshipjet-stg-erp-fjeya6gbdzaqczdp.francecentral-01.azurewebsites.net',
      scpapiurl: 'http://scop-carrier-dev.eba-ha3t28np.us-east-1.elasticbeanstalk.com',
      shippingLabelBaseUrl: 'https://eshipjetsatge.blob.core.windows.net/shipping-labels/',
      baseurl : "https://d21sy78hjwh8o5.cloudfront.net"
    },
    Dev: {
      serviceapiUrl: 'https://eshipjet-stg-srvn-breabmhkhehcedd5.francecentral-01.azurewebsites.net',
      erpapiurl: 'https://eshipjet-stg-erp-fjeya6gbdzaqczdp.francecentral-01.azurewebsites.net',
      scpapiurl: 'https://eshipjet-stg-scpn-byargfehdgdtf8f3.francecentral-01.azurewebsites.net',
      shippingLabelBaseUrl: 'https://eshipjetsatge.blob.core.windows.net/shipping-labels/',
      baseurl : "https://eshipjet-stg-srvn-breabmhkhehcedd5.francecentral-01.azurewebsites.net"
    },
    Demo: {
      serviceapiUrl: 'https://eshipjet-demo-srv-hvacbxf0fqapdpgd.francecentral-01.azurewebsites.net',
      erpapiurl: 'https://eshipjet-demo-erp-f9hjghb6cdcwahf5.francecentral-01.azurewebsites.net',
      scpapiurl: 'https://eshipjet-demo-scpn-drb3g2b5etb0e8hz.francecentral-01.azurewebsites.net',
      shippingLabelBaseUrl: 'https://eshipjetsatge.blob.core.windows.net/shipping-labels/',
      baseurl : "https://d21sy78hjwh8o5.cloudfront.net"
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
  get baseUrl() {
    return this.config[this.currentEnv].baseurl;
  },
};
