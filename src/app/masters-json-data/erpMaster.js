export const erpMaster = {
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
        "header": "ERP Name",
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
      'LocationId',
      'Name',
      'IsActive',
    ],
    thumbnailDetails: {
      Title: 'ERP',
      buttonName: 'Add ERP',
      totalCountLabel: 'Total ERP',
      splitBtnOptions:[{name:"importErp",label:'import ERP'}]
    },
    requiredMasterFormData: [
      "LocationId", "Name", "IsActive"
    ],
    formFieldSections: [
      {
        img: "assets/images/ph_address-book-bold.png", label: 'ERP', masterFormFields: [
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
            label: 'ERP Name',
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
    popupFormHeader: "Create ERP",
    pageTitle: 'ERP',
  }