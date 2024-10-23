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
        "fieldName": "incoterm",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Description",
        "fieldName": "description",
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
      buttonName: 'Add Incoterms',
      totalCountLabel: 'Total Incoterms',
      splitBtnOptions:[{name:"importIncotermsClass",label:'Import Incoterms'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        incoterm: "Incoterm",
        description: "Description",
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
            name: "incoterm",
            label: 'Incoterm',
            type: 'text',
          }, 
          {
            name: "description",
            label: 'Description',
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
    popupAddFormHeader: "Add Incoterms",
    popupEditFormHeader: "Update Incoterms",
    pageTitle: 'Incoterms',
  }