export const paymentTypesMaster = {
    configKey: 'paymenttypes',
    isFilterAvail: false,
    loadBasedOnLocation: false,
    documentCountList :{
      'total': "totalRecords",
      'active' : "totalActive",
      'inActive' : "totalInactive"
    },
    thumbNailFilter:'IsActive',
    columns: [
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
        "header": "Status",
        "fieldName": "IsActive",
        "fieldType": "inputSwitch",
        "editable": false,
        "visible": true,
        "datatype": "string"
      }
    ],
    
    mandatoryColumns: [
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
        paymentType: "Payment Type",
        code: "Payment Code",
        Name: "Description",
        IsActive: "Status"
    },
    formFieldSections: [
      {
        masterFormFields: [
          {
            name: "paymentType",
            label: 'Payment Type',
            type: 'dropdown',
            options: [{ label: 'Sender', value: 'Sender' }, { label: 'Receipt', value: 'Receipt' }, { label: 'Third Party', value: 'Third Party' }, { label: 'Collect', value: 'Collect' }],
            mappedOptionList: '',
            optionLabel: 'label',
            optionValue: 'value',
            isActionable:true,
            bindData:false,
          },
          {
            name: "code",
            label: 'Payment Code',
            type: 'text',
            maxLength: '10',
            editDisable: true
          },
          {
            name: "Name",
            label: 'Description',
            type: 'text',
            maxLength: '15',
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
    popupViewFormHeader: "View Payment Types",
    pageTitle: 'Payment Types',
  }