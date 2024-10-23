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
      "header": "State / Province",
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
      "header": "Zip / Postal Code",
      "fieldName": "ZipCode",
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
      "header": "User ID",
      "fieldName": "UserId",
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
      "header": "Status",
      "fieldName": "IsActive",
      "fieldType": "inputSwitch",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Email Active",
      "fieldName": "emailActive",
      "fieldType": "inputSwitch",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "SMS Active",
      "fieldName": "smsActive",
      "fieldType": "inputSwitch",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Whatsapp Active",
      "fieldName": "whatsappActive",
      "fieldType": "inputSwitch",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Received Active",
      "fieldName": "receivedActive",
      "fieldType": "inputSwitch",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Delivered Active",
      "fieldName": "deliveredActive",
      "fieldType": "inputSwitch",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Exp Active",
      "fieldName": "expActive",
      "fieldType": "inputSwitch",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "All Status Active",
      "fieldName": "allstatusActive",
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
    'User ID',
    'Role Name',
    'Status',
  ],
  thumbnailDetails: {
    Title: 'Users',
    buttonName: 'Add User',
    totalCountLabel: 'Total Users',
    splitBtnOptions:[{name:"importUsers",label:'import users'}]
  },
  requiredMasterFormData: {
    UserId : "User ID",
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
    Password: "Password",
    IsActive: "Status",
  },
  formFieldSections: [
    {
       masterFormFields: [
        {
          name: "UserId",
          label: 'User ID',
          type: 'text',
        },
        {
          name: "LocationId",
          label: 'Location Name',
          type: 'dropdown',
          options: [],
          mappedOptionList: 'location',
          optionLabel: 'LocationName',
          optionValue: 'LocationId',
          isActionable:true,
          bindData:false,
          isOptionLabelMapToPayLoad:false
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
          name: "City",
          label: 'City',
          type: 'text',
        },
		{
          name: "State",
          label: 'State / Province',
          type: 'text',
        },
		{
          name: "ZipCode",
          label: 'Zip / Postal Code',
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
          name: "Phone",
          label: 'Phone No',
          type: 'text',
        },
		{
          name: "Email",
          label: 'Email',
          type: 'text',
        },
        {
          name: "Password",
          label: 'Password',
          type: 'text',
        },
        {
          name: "RoleAssignment",
          label: 'Role Assignment',
          type: 'dropdown',
          options: [],
          mappedOptionList: 'roles',
          optionLabel: 'name',
          optionValue: 'code',
          cls:'user-role-assignment-cls'
        },
        {
          name: "IsActive",
          label: 'Status',
          type: 'inputSwitch',
          cls: 'btnSwitchCls',
          valueType:'boolean'
      },

      ]
       
    },
    {
      label: 'Notification Type',
      masterFormFields:[
      
        {
          name: "emailActive",
          label: 'Email',
          type: 'checkbox',
          cls: 'btnSwitchCls',
          valueType:'boolean'
      },
      {
        name: "smsActive",
        label: 'SMS',
        type: 'checkbox',
        cls: 'btnSwitchCls',
        valueType:'boolean'
    },
    {
      name: "whatsappActive",
      label: 'Whatsapp',
      type: 'checkbox',
      cls: 'btnSwitchCls',
      valueType:'boolean'
  },
  {
    name: "receivedActive",
    label: 'Received',
    type: 'checkbox',
    cls: 'btnSwitchCls',
    valueType:'boolean'
},
{
  name: "deliveredActive",
  label: 'Delivered',
  type: 'checkbox',
  cls: 'btnSwitchCls',
  valueType:'boolean'
},
{
  name: "expActive",
  label: 'Exceptions',
  type: 'checkbox',
  cls: 'btnSwitchCls',
  valueType:'boolean'
},
{
  name: "allstatusActive",
  label: 'All Statuses',
  type: 'checkbox',
  cls: 'btnSwitchCls',
  valueType:'boolean'
},
      ]
    }
  ],

  popupAddFormHeader: "Add User",
  popupEditFormHeader: "Update User",
  pageTitle: 'Users',
}