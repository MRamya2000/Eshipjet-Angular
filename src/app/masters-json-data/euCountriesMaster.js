export const euCountriesMaster = {
  configKey: 'EUCountrylist',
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
      'Country Code',
      'Country Description',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'EU Countries',
      buttonName: 'Add EU Countries',
      totalCountLabel: 'Total EU Countries',
      splitBtnOptions:[{name:"importEUCountries",label:'Import EU Countries'}]
    },
    requiredMasterFormData: {
        'code':"Country Code",
        'Name': "Country Description",
        'IsActive':'Status',
      },
    formFieldSections: [
      {
        masterFormFields: [
           
            {
              name: "Name",
              label: 'Country Description',
              type: 'dropdown',
              optionLabel: 'Name',
              optionValue: 'Name',
              options: [],
              mappedOptionList: 'eucountrylist',
              isActionable:true,
              bindData:false,
            },
            {
              name: "code",
              label: 'Country Code',
              type: 'text',
              maxLength: '2',
              editDisable: true,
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
    popupAddFormHeader: "Add EU Countries",
    popupEditFormHeader: "Update EU Countries",
    popupViewFormHeader: "View EU Countries",
    pageTitle: 'EU Countries',
  }