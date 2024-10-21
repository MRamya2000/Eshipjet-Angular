export const ltlMaster = {
    configKey: 'ltlclass',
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
        "header": "LTL Class Code",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Carrier",
        "fieldName": "carrierName",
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
      'LTL Class Code',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'LTL Class',
      buttonName: 'Add Ltl Class',
      totalCountLabel: 'Total Ltl',
      splitBtnOptions:[{name:"importLtlClass",label:'import Ltl class'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        code: "LTL Class Code",
        carrierName: "Carrier",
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
            name: "code",
            label: 'LTL Class Code',
            type: 'text',
          },
          {
            name: "carrierName",
            label: 'Carrier',
            type: 'dropdown',
            options: [],
            mappedOptionList: 'carriers',
            optionLabel: 'CarrierName',
            optionValue: 'CarrierName',
            isActionable:true,
            bindData:false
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
    popupFormHeader: "Create LTL Class",
    pageTitle: 'LTL Class',
  }