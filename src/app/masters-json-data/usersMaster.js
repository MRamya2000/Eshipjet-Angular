export const userMaster = {
  configKey: 'users',
  isFilterAvail: true,
  loadBasedOnLocation: true,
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
      "header": "User ID",
      "fieldName": "UserId",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Company Name",
      "fieldName": "LocationName",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "First Name",
      "fieldName": "FirstName",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Last Name",
      "fieldName": "LastName",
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
    }
  ],
  
  mandatoryColumns: [
    'Location Name',
    'First Name',
    'Last Name',
    'Company Name',
    'Phone No',
    'Email',
    'Address Line 1',
    'User ID',
    'Role',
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
    LocationName: "Company Name",
    FirstName: "First Name",
    LastName: "Last Name",
    Phone: "Phone No",
    Email: "Email",
    AddressLine1: "Address Line 1",
    AddressLine2: "Address Line 2",
    State: "State / Province",
    City: "City",
    ZipCode: "Zip / Postal Code",
    Country: "Country",
    Password: "Password",
    Role: "Role",
    IsActive: "Status",
  },
  formFieldSections: [
    {
       masterFormFields: [
        {
          name: "UserId",
          label: 'User ID',
          type: 'text',
          editDisable: true,
          cls:'user-location-id-assignment-cls'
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
          bindData:true,
          isOptionLabelMapToPayLoad:false,
          cls:'user-location-id-assignment-cls',
          bindField: ["LocationName","AddressLine1", "AddressLine2", "City", "State", "ZipCode", "Country"] 
        },
        {
          name: "LocationName",
          label: 'Company Name',
          type: 'text',
          maxLength: '35',
          editDisable: true,
        },
        {
          name: "FirstName",
          label: 'First Name',
          type: 'text',
          maxLength: '35',
        },
        {
          name: "LastName",
          label: 'Last Name',
          type: 'text',
          maxLength: '35',
        },
        {
          name: "AddressLine1",
          label: 'Address Line 1',
          type: 'text',
          maxLength: '35',
        },
		    {
          name: "AddressLine2",
          label: 'Address Line 2',
          type: 'text',
          maxLength: '35'
        },
		    {
          name: "City",
          label: 'City',
          type: 'text',
          maxLength: '35'
        },
		    {
          name: "State",
          label: 'State / Province',
          type: 'text',
          maxLength: '3'
        },
		    {
          name: "ZipCode",
          label: 'Zip / Postal Code',
          type: 'text',
          maxLength: '10'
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
          type: 'phonenumber',
          maxLength: '15'
        },
		    {
          name: "Email",
          label: 'Email',
          type: 'email',
          maxLength: '50'
        },
        {
          name: "Password",
          label: 'Password',
          type: 'password',
          editDisable: true
        },
        {
          name: "Role",
          label: 'Role Assignment',
          type: 'dropdown',
          options: [],
          mappedOptionList: 'roles',
          optionLabel: 'Name',
          optionValue: 'code',
          cls:'user-role-assignment-cls',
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
  popupViewFormHeader: "View User",
  pageTitle: 'Users',
}