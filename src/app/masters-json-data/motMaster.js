export const motMaster = {
    configKey: 'mot',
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
        "header": "Mode",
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
      'Location Name',
      'Mode',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Mode Of Transports',
      buttonName: 'Add Mode Of Transport',
      totalCountLabel: 'Total Mode Of Transports',
      splitBtnOptions:[{name:"importMotClass",label:'Import Mode Of Transports'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        code: "Mode",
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
            label: 'Mode',
            type: 'text',
            maxLength: '10',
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
    popupAddFormHeader: "Add Mode Of Transport",
    popupEditFormHeader: "Update Mode Of Transport",
    popupViewFormHeader: "View Mode Of Transport",
    pageTitle: 'Mode Of Transports',
  }