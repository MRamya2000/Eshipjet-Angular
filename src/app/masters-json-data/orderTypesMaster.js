export const orderTypes = {
    configKey: 'ordertypes',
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
        "header": "Order Type Code",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Order Type Description",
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
      'Order Type Code',
      'Order Type Description',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Order Types',
      buttonName: 'Add Order Type',
      totalCountLabel: 'Total Order Types',
      splitBtnOptions:[{name:"importOrderTypes",label:'Import Order Types'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        Name: "Order Type Description",
        code: "Order Type Code",
        IsActive: "Status"
    },
    formFieldSections: [
      {
        // img: "assets/images/ph_address-book-bold.png", label: 'Order Type', 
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
            name: "code",
            label: 'Order Type Code',
            type: 'text',
            maxLength: '10',
            editDisable: true
          },
          {
            name: "Name",
            label: 'Order Type Description',
            labelClass: 'otdcss',            
            type: 'text',
            maxLength: '50'
          },
          {
            name: "IsActive",
            label: 'Status',
            labelClass:'statusCss',
            type: 'inputSwitch',
            cls: 'switchCls',
            valueType:'boolean',
          }
        ]
      }],
    popupAddFormHeader: "Add Order Type",
    popupEditFormHeader: "Update Order Type",
    popupEditFormHeader: "Update Order Type",
    popupViewFormHeader: "View Order Type",
    pageTitle: 'Order Types',
  }