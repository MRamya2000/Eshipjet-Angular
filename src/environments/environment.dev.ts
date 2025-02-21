
export const environment = {
  production: false,
  currentEnv: 'Dev', // Default environment, overridden at runtime
  config: {
    Dev: {
      serviceapiUrl: 'https://dev-api-v1.eshipjet.site',
      erpapiurl: 'https://eshipjet-stg-erp-fjeya6gbdzaqczdp.francecentral-01.azurewebsites.net',
      scpapiurl: 'https://carrier-api-v1.eshipjet.site',
      env:'dev',
      frontBaseUrl : "https://dev.eshipjet.site"
    },
    Demo: {
      serviceapiUrl: 'https://demo-api-v1.eshipjet.site',
      erpapiurl: 'https://eshipjet-demo-erp-f9hjghb6cdcwahf5.francecentral-01.azurewebsites.net',
      scpapiurl: 'https://carrier-api-v1.eshipjet.site',
      env:'demo',
      frontBaseUrl : "https://demo.eshipjet.site"
    },
    Local: {
      serviceapiUrl: 'http://localhost:3000',
      erpapiurl: 'http://localhost:3200',
      scpapiurl: 'http://localhost:5001',
      env:'local',
      frontBaseUrl : "http://localhost:4200"
    },
    DriveMedical: {
      serviceapiUrl: 'https://drivemedical-service-api-v1.eshipjet.site',
      erpapiurl: 'https://eshipjet-demo-erp-f9hjghb6cdcwahf5.francecentral-01.azurewebsites.net',
      scpapiurl: 'https://drivemedical-carrier-api-v1.eshipjet.site',
      env:'DriveMedical',
      frontBaseUrl : "https://drivemedical.eshipjet.site"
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
  selectOnFocusEnabled: true,  // Add this toggle for enabling/disabling the directive
  enableDangerousGoods: true,  
};

