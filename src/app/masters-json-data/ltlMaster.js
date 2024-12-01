export const ltlMaster = {
    configKey: 'ltlclass',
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
        "header": "LTL Class",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Ship Method",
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
      'LTL Class',
      'Ship Method',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'LTL Classes',
      buttonName: 'Add LTL Class',
      totalCountLabel: 'Total LTL Classes',
      splitBtnOptions:[{name:"importLtlClass",label:'Import LTL Classes'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        code: "LTL Class",
        carrierName: "Ship Method",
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
            maxLength: '10',
            editDisable: true
          },
          {
            name: "carrierName",
            label: 'Ship Method',
            type: 'dropdown',
            options: [],
            mappedOptionList: 'carrierconfiguration',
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
    popupAddFormHeader: "Add LTL Class",
    popupEditFormHeader: "Update LTL Class",
    popupViewFormHeader: "View LTL Class",
    pageTitle: 'LTL Classes',
  }