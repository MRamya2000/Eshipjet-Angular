export const nmfcMaster = {
    configKey: 'nmfc',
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
        "header": "NMFC Code",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "NMFC Description",
        "fieldName": "description",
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
      'NMFC Code',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'NMFC Class',
      buttonName: 'Add Nmfc Class',
      totalCountLabel: 'Total Nmfc',
      splitBtnOptions:[{name:"importNmfcClass",label:'import Nmfc class'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        code: "NMFC Code",
        description: "NMFC Description",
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
            label: 'NMFC Code',
            type: 'text',
          },
          {
            name: "description",
            label: 'NMFC Description',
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
    popupFormHeader: "Create NMFC Class",
    pageTitle: 'NMFC Class',
  }