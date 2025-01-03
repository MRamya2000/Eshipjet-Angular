export const trackingRangeMaster = {
    configKey: 'trackingrange',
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
        "header": "Carrier",
        "fieldName": "Carrier",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Range From",
        "fieldName": "fromrange",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Range To",
        "fieldName": "torange",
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
      'Carrier',
      "Range From",
      "Range To",
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Tracking Range',
      buttonName: 'Add Tracking Range',
      totalCountLabel: 'Total Tracking Range',
      splitBtnOptions:[{name:"importTrackingRange",label:'Import Tracking Range'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        Carrier: "Carrier",
        fromrange: "Range From",
        torange: "Range To",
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
            isActionable: true,
            bindData:false,
            editDisable: false,
          },
          {
            name: "Carrier",
            label: 'Carrier',
            type: 'dropdown',
            options: [],
            mappedOptionList: 'carrierconfiguration',
            optionLabel: 'label',
            optionValue: 'value',
            isActionable: true,
            editDisable: false
          }, 
          {
            name: "fromrange",
            label: 'Range From',
            type: 'number',
            onChangeFlag: true,
            
            editDisable: true
          },
          {
            name: "torange",
            label: 'Range To',
            type: 'number',
            onChangeFlag: true,
            
            editDisable: true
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
    popupAddFormHeader: "Add Tracking Range",
    popupEditFormHeader: "Update Tracking Range",
    popupViewFormHeader: "View Tracking Range",
    pageTitle: 'Tracking Range',
  }