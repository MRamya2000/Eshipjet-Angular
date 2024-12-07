export const dimensionsMaster = {
    configKey: 'dimensions',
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
        "header": "Dimension Code",
        "fieldName": "Name",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Dimension Value",
        "fieldName": "dimensionvalue",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Length",
        "fieldName": "Length",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Width",
        "fieldName": "Width",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Height",
        "fieldName": "Height",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Maximum Weight",
        "fieldName": "maxweight",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Material Weight",
        "fieldName": "materialweight",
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
      },
    ],
    
    mandatoryColumns: [
      'Location Name',
      'Dimension Code',
      'Dimension Value',
      'Length',
      'Width',
      'Height',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Dimensions',
      buttonName: 'Add Dimensions',
      totalCountLabel: 'Total Dimensions',
      splitBtnOptions:[{name:"importDimensionsClass",label:'Import Dimensions'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        Name: "Name",
        Length: "Length (inch/cm)",
        Width: "Width (inch/cm)",
        Height: "Height (inch/cm)",
        IsActive: "Status",
        // Name: `{${formFieldSections.masterFormFields.name.length} x ${formFieldSections.masterFormFields.name.width} x ${formFieldSections.masterFormFields.name.height}}`,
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
            name: "Name",
            label: 'Name',
            type: 'text',
            maxLength: '10',
            editDisable: true

          }, 
          {
            name: "Length",
            label: 'Length (inch/cm)',
            type: 'number',
            onChangeFlag: true         
          },
          {
            name: "Width",
            label: 'Width (inch/cm)',
            type: "number",
            onChangeFlag: true
          },
          {
            name: "Height",
            label: 'Height (inch/cm)',
            type: 'number',
            onChangeFlag: true
          },
          {
            name: "maxweight",
            label: 'Maximum Weight',
            type: 'number',
          },
          {
            name: "materialweight",
            label: 'Material Weight',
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
    popupAddFormHeader: "Add Dimensions",
    popupEditFormHeader: "Update Dimensions",
    popupViewFormHeader: "View Dimensions",

    pageTitle: 'Dimensions',

    limitValues: [
      "Length", "Width", "Height"
    ]
  }