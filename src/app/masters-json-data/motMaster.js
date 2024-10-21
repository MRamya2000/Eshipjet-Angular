export const motMaster = {
    configKey: 'mot',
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
        "header": "Mode",
        "fieldName": "mode",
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
      'Mode',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Mode of Transport',
      buttonName: 'Add Mode of transport',
      totalCountLabel: 'Total MOT',
      splitBtnOptions:[{name:"importMotClass",label:'import Mot class'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        mode: "Mode",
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
            name: "mode",
            label: 'Mode',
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
    popupFormHeader: "Create Mode of Transport",
    pageTitle: 'Mode of Transport',
  }