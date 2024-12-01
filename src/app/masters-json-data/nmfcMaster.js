export const nmfcMaster = {
    configKey: 'nmfc',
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
        "header": "NMFC Code",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "NMFC Description",
        "fieldName": "Name",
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
      'NMFC Code',
      'Ship Method',
      'Status'
    ],
    thumbnailDetails: {
      Title: 'NMFC Classes',
      buttonName: 'Add NMFC',
      totalCountLabel: 'Total NMFC Classes',
      splitBtnOptions:[{name:"importNmfcClass",label:'Import NMFC Classes'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        code: "NMFC Code",
        Name: "NMFC Description",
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
            maxLength: '10',
            editDisable: true
          },
          {
            name: "Name",
            label: 'NMFC Description',
            type: 'text',
            maxLength: '50'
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
    popupAddFormHeader: "Add NMFC Class",
    popupEditFormHeader: "Update NMFC Class",
    popupViewFormHeader: "View NMFC Class",
    pageTitle: 'NMFC Classes',
  }