export const countriesMaster = {
    configKey: 'countrylist',
    documentCountList :{
      'total': "totalRecords",
      'active' : "totalActive",
      'inActive' : "totalInactive"
    },
    thumbNailFilter:'IsActive',
    columns: [
      {
        "header": "Country Code",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Country Description",
        "fieldName": "name",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Region",
        "fieldName": "region",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Currency",
        "fieldName": "currency",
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
      'Country Code',
      'Country Description',
      'Region',
      'Currency',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'Countries',
      buttonName: 'Add Countries',
      totalCountLabel: 'Total Countries',
      splitBtnOptions:[{name:"importCountries",label:'Import Countries'}]
    },
    requiredMasterFormData: {
        'code':"Country Code",
        'name': "Country Description",
        'region': 'Region',
        'currency': 'Currency',
        'IsActive':'Status',
      },
    formFieldSections: [
      {
        masterFormFields: [
          {
            name: "code",
            label: 'Country Code',
            type: 'text',
            maxLength: '2',
            editDisable: true,
            onChangeFlag: true
          },
          {
            name: "name",
            label: 'Country Description',
            type: 'text',
            maxLength: '60'
          },
          {
            name: "region",
            type: "dropdown",
            label: "Region",
            options: [
                { name: "APAC", code: "APAC" },
                { name: "EMEA", code: "EMEA" },
            ],
            optionLabel: "name",
            optionValue: "name",
        },
        {
            name: "currency",
            label: 'Currency',
            type: 'text',
            maxLength: '3',
            onChangeFlag: true
        },
          {
            name: "IsActive",
            label: 'Status',
            type: 'inputSwitch',
            cls: 'switchCls',
            valueType:'boolean'
          }
        ]
      }],
    popupAddFormHeader: "Add Countries",
    popupEditFormHeader: "Update Countries",
    popupViewFormHeader: "View Countries",
    pageTitle: 'Countries',
  }