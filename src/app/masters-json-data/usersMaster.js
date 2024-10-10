export const userMaster = {
  configKey: 'users',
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
      "header": "Company Name",
      "fieldName": "CompanyName",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Phone",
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
      "header": "Contact Name",
      "fieldName": "ContactName",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Address Line 1",
      "fieldName": "AddressLine1",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Address Line 2",
      "fieldName": "AddressLine2",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Pin/ZipCode",
      "fieldName": "ZipCode",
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
      "header": "State",
      "fieldName": "State",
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
      "header": "Role",
      "fieldName": "Role",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "User Id",
      "fieldName": "UserId",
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
    'UserId',
    'Role',
    'IsActive',
  ],
  thumbnailDetails: {
    Title: 'Users',
    buttonName: 'Add User',
    totalCountLabel: 'Total Users',
    splitBtnOptions:[{name:"importUsers",label:'import users'}]
  },
  requiredMasterFormData: {
    LocationId: "Location ID",
    CompanyName: "Company Name",
    Phone: "Phone",
    Email: "Email",
    ContactName: "Contact Name",
    AddressLine1: "Address Line 1",
    AddressLine2: "Address Line 2",
    ZipCode: "Zip/Postal Code",
    City: "City",
    State: "State",
    Country: "Country",
    UserId: "User ID",
    Password: "Password",
    IsActive: "Status",
  },
  formFieldSections: [
    {
      img: "assets/images/ph_address-book-bold.png", label: 'Users', masterFormFields: [
        {
          name: "LocationId",
          label: 'Location Name',
          type: 'dropdown',
          options: [],
          mappedOptionList: 'location',
          optionLabel: 'LocationName',
          optionValue: 'LocationId',
          isActionable:true,
          bindData:true
        },
        {
          name: "CompanyName",
          label: 'Company Name',
          type: 'text',
        },
        {
          name: "Phone",
          label: 'Phone',
          type: 'text',
        },
        {
          name: "Email",
          label: 'Email',
          type: 'text',
        },
        {
          name: "ContactName",
          label: 'Contact Name',
          type: 'text',
        },
        {
          name: "AddressLine1",
          label: 'Address Line 1',
          type: 'text',
        },
        {
          name: "AddressLine2",
          label: 'Address Line 2',
          type: 'text',
        },
        {
          name: "ZipCode",
          label: 'Zip/Postal Code',
          type: 'text',
        },
        {
          name: "City",
          label: 'City',
          type: 'text',
        },
        {
          name: "State",
          label: 'State',
          type: 'text',
        },
        {
          name: "Country",
          label: 'Country',
          type: 'dropdown',
          options: [],
          mappedOptionList: 'countrylist',
          optionLabel: 'name',
          optionValue: 'code'
        },
        {
          name: "Role",
          label: 'Role',
          type: 'dropdown',
          options: [],
          mappedOptionList: '',
          optionLabel: 'name',
          optionValue: 'code'
        },
        {
          name: "UserId",
          label: 'User ID',
          type: 'text',
        },
        {
          name: "Password",
          label: 'Password',
          type: 'text',
        },
        {
          name: "IsActive",
          label: 'Status',
          type: 'inputSwitch',
          cls: 'switchCls',
          valueType:'boolean'
        }

      ]
    }],
  popupFormHeader: "Create a User",
  pageTitle: 'Users',
}