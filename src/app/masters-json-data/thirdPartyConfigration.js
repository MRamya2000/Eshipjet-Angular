export const thirdPartyMaster = {
  configKey: 'thirdpartyconfig',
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
      "header": "Account #",
      "fieldName": "Account",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Contact Name",
      "fieldName": "ContactName",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Company Name",
      "fieldName": "CompanyName",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    }, 
    {
      "header": "Address Line 1",
      "fieldName": "AddressLine1",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Address Line 2",
      "fieldName": "AddressLine2",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "City",
      "fieldName": "City",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "State / Province",
      "fieldName": "State",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Zip / Postal Code",
      "fieldName": "ZipCode",
      "fieldType": "Textbox",
      "editable": false,
      "visible": true,
      "datatype": "string"
    },
    {
      "header": "Country",
      "fieldName": "Country",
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
    'Account #',
    'Contact Name',
    'Company Name', 
    'Zip / Postal Code',
    'Country',
    'Status',
  ],
  thumbnailDetails: {
    Title: 'Third Parties',
    buttonName: 'Add Third Party',
    totalCountLabel: 'Total Third Parties',
    splitBtnOptions:[{name:"importThirdParty",label:'Import Third Parties'}]
  },
  requiredMasterFormData: {
    LocationName: "Location Name",
    Account: "Account #",
    ContactName: "Contact Name",
    CompanyName: "Company Name",
    AddressLine1: "Address Line 1",
    AddressLine2: "Address Line 2",
    City: "City",
    State: "State / Province", 
    ZipCode: "Zip / Postal Code",
    Country: "Country",
    IsActive: "Status",
  },
  formFieldSections: [
    {
       masterFormFields: [
        {
          name: "LocationId",
          label: 'Location Name ',
          type: 'dropdown',
          options: [],
          mappedOptionList: 'location',
          optionLabel: 'LocationName',
          optionValue: 'LocationId',
          isActionable:true,
          bindData:false,
          isOptionLabelMapToPayLoad:false,
        },
        {
          name: "Account",
          label: 'Account #',
          type: 'text',
        },
        {
          name: "ContactName",
          label: 'Contact Name',
          type: 'text',
          maxLength: '35'
        },
        {
          name: "CompanyName",
          label: 'Company Name',
          type: 'text',
          maxLength: '35'
        },
        {
          name: "AddressLine1",
          label: 'Address Line 1',
          type: 'text',
          maxLength: '35'
        },
		{
          name: "AddressLine2",
          label: 'Address Line 2',
          type: 'text',
          maxLength: '35'
        },
		{
          name: "City",
          label: 'City',
          type: 'text',
          maxLength: '35'
        },
		{
          name: "State",
          label: 'State / Province',
          type: 'text',
          maxLength: '3'
        },
		{
          name: "ZipCode",
          label: 'Zip / Postal Code',
          type: 'text',
          maxLength: '10'
        },
		{
          name: "Country",
          label: 'Country',
          type: 'dropdown',
          options: [],
          mappedOptionList: 'countrylist',
          optionLabel: 'name',
          optionValue: 'code'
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
  popupAddFormHeader: "Add Third Party",
  popupEditFormHeader: "Update Third Party",
  popupViewFormHeader: "View Third Party",
  pageTitle: 'Third Parties',
}