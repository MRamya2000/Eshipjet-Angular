export const incotermsMaster = {
    configKey: 'incoterms',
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
        "header": "Incoterm",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Description",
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
      'Incoterm',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Incoterms',
      buttonName: 'Add Incoterm',
      totalCountLabel: 'Total Incoterms',
      splitBtnOptions:[{name:"importIncotermsClass",label:'Import Incoterms'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        code: "Incoterm",
        Name: "Description",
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
            label: 'Incoterm',
            type: 'text',
            maxLength: '10'
          }, 
          {
            name: "Name",
            label: 'Description',
            type: 'text',
            maxLength: '15'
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
    popupAddFormHeader: "Add Incoterm",
    popupEditFormHeader: "Update Incoterm",
    pageTitle: 'Incoterms',
  }