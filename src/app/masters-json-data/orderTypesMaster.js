export const orderTypes = {
    configKey: 'orderTypes',
    documentCountList :{
      'total': "totalRecords",
      'active' : "totalActive",
      'inActive' : "totalInactive"
    },
    thumbNailFilter:'IsActive',
    columns: [
      {
        "header": "Location Id",
        "fieldName": "LocationId",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string",
      },
      {
        "header": "Document Type",
        "fieldName": "Name",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Code",
        "fieldName": "code",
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
      'LocationId',
      'Name',
      'code',
      'IsActive',
    ],
    thumbnailDetails: {
      Title: 'Order Types',
      buttonName: 'Add Order Types',
      totalCountLabel: 'Total Order Types',
      splitBtnOptions:[{name:"importOrderTypes",label:'import Order Types'}]
    },
    requiredMasterFormData: [
      "LocationId", "Name", "code", "IsActive"
    ],
    formFieldSections: [
      {
        img: "assets/images/ph_address-book-bold.png", label: 'Order Type', masterFormFields: [
          {
            name: "LocationId",
            label: 'Location Id',
            type: 'dropdown',
            options: [],
            mappedOptionList: 'location',
            optionLabel: 'LocationName',
            optionValue: 'LocationId',
            isActionable:true
          },
          {
            name: "Name",
            label: 'Document Type',
            type: 'text',
          },
          {
            name: "code",
            label: 'Code',
            type: 'text',
          },
          {
            name: "IsActive",
            label: 'Status',
            type: 'inputSwitch',
            cls: 'switchCls'
          }
        ]
      }],
    popupFormHeader: "Create a Order Type",
    pageTitle: 'Order Types',
  }