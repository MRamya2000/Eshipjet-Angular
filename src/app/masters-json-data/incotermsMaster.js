export const incotermsMaster = {
    configKey: 'incoterms',
     isFilterAvail: false,
    loadBasedOnLocation: false,
    documentCountList :{
      'total': "totalRecords",
      'active' : "totalActive",
      'inActive' : "totalInactive"
    },
    thumbNailFilter:'IsActive',
    columns: [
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
        code: "Incoterm",
        Name: "Description",
        IsActive: "Status"
    },
    formFieldSections: [
      {
        masterFormFields: [
          {
            name: "code",
            label: 'Incoterm',
            type: 'text',
            maxLength: '10',
            editDisable: true
          }, 
          {
            name: "Name",
            label: 'Description',
            type: 'text',
            maxLength: '50'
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
    popupViewFormHeader: "View Incoterm",
    pageTitle: 'Incoterms',
  }