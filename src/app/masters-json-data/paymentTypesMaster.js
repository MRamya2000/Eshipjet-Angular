export const paymentTypesMaster = {
    configKey: 'paymenttypes',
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
        "header": "Payment Type",
        "fieldName": "paymentType",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Payment Code",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Description",
        "fieldName": "Name",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Global",
        "fieldName": "IsGlobal",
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
      'Payment Type',
      'Payment Code',
      'Description',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Payment Types', 
      buttonName: 'Add Payment Types',
      totalCountLabel: 'Total Payment Types',
      splitBtnOptions:[{name:"importPaymentTypesClass",label:'Import Payment Types'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        paymentType: "Payment Type",
        code: "Payment Code",
        Name: "Description",
        IsGlobal: "Global",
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
            name: "paymentType",
            label: 'Payment Type',
            type: 'text',
          },
          {
            name: "code",
            label: 'Payment Code',
            type: 'text',
          },
          {
            name: "Name",
            label: 'Description',
            type: 'text',
          },
          {
            name: "IsGlobal",
            label: 'Global',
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
    popupAddFormHeader: "Add Payment Types",
    popupEditFormHeader: "Update Payment Types",
    pageTitle: 'Payment Types',
  }