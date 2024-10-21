export const packageTypesMaster = {
    configKey: 'packagetypes',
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
        "header": "Package Code",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Package Type",
        "fieldName": "packageType",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Carrier Description",
        "fieldName": "carrierDescription",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Dimension Units",
        "fieldName": "dimensionUnits",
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
      'Package Code',
      'Package Type',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Package Type', 
      buttonName: 'Add Package Type',
      totalCountLabel: 'Total Package Type',
      splitBtnOptions:[{name:"importPackageTypeClass",label:'import Package Type'}]
    },
    requiredMasterFormData: {
        LocationId: "Location Name",
        code: "Package Code",
        packageType: "Package Type",
        carrierDescription: "Carrier Description",
        dimensionUnits: "Dimension Units",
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
            label: 'Package Code',
            type: 'text',
          },
          {
            name: "packageType",
            label: 'Package Type',
            type: 'text',
          },
          {
            name: "carrierDescription",
            label: 'Carrier Description',
            type: 'dropdown',
            options: [],
            mappedOptionList: 'carriers',
            optionLabel: 'CarrierName',
            optionValue: 'CarrierName',
            isActionable:true,
            bindData:false
          },
          {
            name: "dimensionUnits",
            label: 'Dimension Units',
            type: 'dropdown',
            options: [{ label: 'CM', value: 'CM' }, { label: 'IN', value: 'IN' }],
            mappedOptionList: '',
            optionLabel: 'label',
            optionValue: 'value',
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