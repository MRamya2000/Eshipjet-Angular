export const dimensionsMaster = {
    configKey: 'dimensions',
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
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Length (inch/cm)",
        "fieldName": "length",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Width (inch/cm)",
        "fieldName": "width",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Height (inch/cm)",
        "fieldName": "height",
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
      'Length (inch/cm)',
      'Width (inch/cm)',
      'Height (inch/cm)',
      'Maximum Allowed Weight',
      'Material Weight',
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
        code: "Dimension Code",
        length: "Length (inch/cm)",
        width: "Width (inch/cm)",
        height: "Height (inch/cm)",
        maxweight: "Maximum Weight",
        materialweight: "Material Weight",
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
            name: "code",
            label: 'Dimension Code',
            type: 'text',
          }, 
          {
            name: "length",
            label: 'Length (inch/cm)',
            type: 'text',
          },
          {
            name: "width",
            label: 'Width (inch/cm)',
            type: 'text',
          },
          {
            name: "height",
            label: 'Height (inch/cm)',
            type: 'text',
          },
          {
            name: "maxweight",
            label: 'Maximum Weight',
            type: 'text',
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
    pageTitle: 'Dimensions',
  }