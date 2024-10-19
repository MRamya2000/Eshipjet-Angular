export const thirdPartyMaster = {
  configKey: 'thirdparty',
  documentCountList :{
    'total': "totalRecords",
    'active' : "totalActive",
    'inActive' : "totalInactive"
  },
  thumbNailFilter:'IsActive',
  columns: [
    {
      "header": "Location Name",
      "fieldName": "LocationName",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string",
    },
    {
      "header": "Carrier",
      "fieldName": "Carrier",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Contact Name",
      "fieldName": "ContactName",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Company Name",
      "fieldName": "CompanyName",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
   
    {
      "header": "Account",
      "fieldName": "Account",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Customer Id",
      "fieldName": "CustomerId",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Phone No",
      "fieldName": "Phone",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Email",
      "fieldName": "Email",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "AddressLine1",
      "fieldName": "AddressLine1",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "AddressLine2",
      "fieldName": "AddressLine2",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Country",
      "fieldName": "Country",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "State",
      "fieldName": "State",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "City",
      "fieldName": "City",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "ZipCode",
      "fieldName": "ZipCode",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Status",
      "fieldName": "IsActive",
      "fieldType": "inputSwitch",
      "editable": false,
      "visible": true,
      "datatype": "string"
    }
  ],
  
  mandatoryColumns: [
    'Location Name',
    'Contact Name',
    'Company Name',
    'Phone No',
    'Email',
    'Address Line 1',
    'Carrier',
    'Customer Id',
    'Status',
  ],
  thumbnailDetails: {
    Title: 'Third Party',
    buttonName: 'Add Third Party',
    totalCountLabel: 'Total Third Party',
    splitBtnOptions:[{name:"importThirdParty",label:'import Third Party'}]
  },
  requiredMasterFormData: {
    LocationId: "Location Name",
    ContactName: "Contact Name",
    CompanyName: "Company Name",
    Phone: "Phone No",
    Email: "Email",
    AddressLine1: "Address Line 1",
    AddressLine2: "Address Line 2",
    State: "State / Province",
    City: "City",
    ZipCode: "Zip / Postal Code",
    Country: "Country",
    UserId: "User ID",
    Password: "Password",
    IsActive: "Status",
  },
  formFieldSections: [
    {
      img: "assets/images/ship.png", label: 'Name and Contact', masterFormFields: [ {
        name: "LocationId",
        label: 'Location ID',
        type: 'dropdown',
        options: [],
        mappedOptionList: 'location',
        optionLabel: 'LocationName',
        optionValue: 'LocationId',
        isActionable:true,
        bindData:false
      },{
        name: "Carrier",
        label: 'Carrier',
        type: 'dropdown',
        options: [],
        mappedOptionList: 'carriers',
        optionLabel: 'CarrierName',
        optionValue: 'CarrierName',
        isActionable:true,
        bindData:false
      },
      {
        name: "ContactName",
        label: 'Contact Name',
        type: 'text',
      },
      {
        name: "CompanyName",
        label: 'Company Name',
        type: 'text',
      },{
        name: "Account",
        label: 'Account#',
        type: 'text',
      },{
        name: "CustomerId",
        label: 'Customer Id',
        type: 'text',
      },{
        name: "Phone",
        label: 'Phone',
        type: 'text',
      },{
        name: "Email",
        label: 'Email',
        type: 'text',
      }
    ]

    }
    ,{
      img: "assets/images/ship.png", label: 'Address Info', masterFormFields: [
        
        {
          name: "AddressLine1",
          label: 'Address Line1',
          type: 'text',
        },
        {
          name: "AddressLine2",
          label: 'Address Line2',
          type: 'text',
        },{
          name: "Country",
          label: 'Country',
          type: 'dropdown',
          options: [],
          mappedOptionList: 'countrylist',
          optionLabel: 'name',
          optionValue: 'code',
          isActionable:true,
          bindData:false
        },
        {
          name: "State",
          label: 'State',
          type: 'text',
        },
        {
          name: "City",
          label: 'City',
          type: 'text',
        },
        {
          name: "ZipCode",
          label: 'ZipCode',
          type: 'text',
        },{
          name: "IsActive",
          label: 'Status',
          type: 'inputSwitch',
          cls: 'switchCls',
          valueType:'boolean'
        }
      ]
    }],
  popupFormHeader: "Create Third Party",
  pageTitle: 'Third Party',
}