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
        "header": "Location Name",
        "fieldName": "LocationName",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string",
      },
      {
        "header": "Order Code",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Order Type",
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
      'Location Name',
      'Order Type',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Order Types',
      buttonName: 'Add Order Type',
      totalCountLabel: 'Total Order Types',
      splitBtnOptions:[{name:"importOrderTypes",label:'import Order Types'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        Name: "Order Type",
        code: "Order Code",
        IsActive: "Status"
    },
    formFieldSections: [
      {
        img: "assets/images/ph_address-book-bold.png", label: 'Order Type', masterFormFields: [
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
            name: "code",
            label: 'Order Code',
            type: 'text',
          },
          {
            name: "Name",
            label: 'Order Type',
            type: 'text',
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
    popupFormHeader: "Create Order Type",
    pageTitle: 'Order Types',
  }