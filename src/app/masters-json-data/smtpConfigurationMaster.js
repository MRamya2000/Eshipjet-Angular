export const smtpConfigurationMaster = {
    configKey: 'smtpconfiguration',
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
        "header": "SMTP Server Name",
        "fieldName": "serverName",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Port No",
        "fieldName": "portNumber",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Email",
        "fieldName": "email",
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
        "header": "Password",
        "fieldName": "password",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Email Priority",
        "fieldName": "emailPriority",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "User Email",
        "fieldName": "userEmail",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "SSL",
        "fieldName": "IsSSL",
        "fieldType": "inputSwitch",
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
      'SMTP Server Name',
      'Port No',
      'Email',
      'User ID',
      'Password',
      'User Email',
      'SSL',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'SMTP Configs', 
      buttonName: 'Add SMTP Config',
      totalCountLabel: 'Total SMTP Configs',
      splitBtnOptions:[{name:"importSMTPClass",label:'Import SMTP Configs'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        serverName: "SMTP Server Name",
        portNumber: "Port No",
        email: "Email",
        UserId: "User ID",
        password: "Password",
        emailPriority: "Email Priority",
        userEmail: "User Email",
        IsSSL: "SSL",
        IsActive: "Status"
    },
    formFieldSections: [
      {
        masterFormFields: [
          {
            name: "LocationId",
            label: 'Location Name',
            type: 'dropdown',
            options: [],
            mappedOptionList: 'location',
            optionLabel: 'LocationName',
            optionValue: 'LocationId',
            isActionable:true,
            bindData:false
          },
          {
            name: "serverName",
            label: 'SMTP Server Name',
            type: 'text',
          },
          {
            name: "portNumber",
            label: 'Port No',
            type: 'text',
          },
          {
            name: "email",
            label: 'Email',
            type: 'email',
          },
          {
            name: "UserId",
            label: 'User ID',
            type: 'text',
            editDisable: true
          },
          {
            name: "password",
            label: 'Password',
            type: 'password',
            isEditflag: true
          },
          {
            name: "emailPriority",
            label: 'Email Priority',
            type: 'dropdown',
            options: [{ label: 'High', value: 'High' }, { label: 'Low', value: 'Low' }],
            mappedOptionList: '',
            optionLabel: 'label',
            optionValue: 'value',
            isActionable:true,
            bindData:false,
          },
          {
            name: "userEmail",
            label: 'User Email',
            type: 'text',
          },
          {
            name: "IsSSL",
            label: 'SSL',
            type: 'checkbox',
            cls: 'switchCls',
            valueType:'boolean'
          },
          {
            name: "IsActive",
            label: 'Status',
            type: 'inputSwitch',
            cls: 'switchCls',
            valueType:'boolean',
          }
        ]
      }],
    popupAddFormHeader: "Add SMTP Config",
    popupEditFormHeader: "Update SMTP Config",
    popupViewFormHeader: "View SMTP Config",
    pageTitle: 'SMTP Config',
  }