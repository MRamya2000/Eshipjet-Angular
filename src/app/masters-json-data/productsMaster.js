export const productsMaster = {
    configKey: 'products',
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
        "header": "Item No",
        "fieldName": "ItemNo",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Product No",
        "fieldName": "ProductNo",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Description",
        "fieldName": "Description",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Quantity",
        "fieldName": "Quantity",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "number"
      },
      {
        "header": "Unit Cost",
        "fieldName": "UnitCost",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Unit Weight",
        "fieldName": "UnitWeight",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Dimensions",
        "fieldName": "Dimension",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Harmonized Code",
        "fieldName": "HTSCode",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "ECCN",
        "fieldName": "ECCN",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "UN No",
        "fieldName": "UN",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Class",
        "fieldName": "Class",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "NMFC",
        "fieldName": "NMFC",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "UOM",
        "fieldName": "UOM",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "string"
      },
      {
        "header": "EPC-RFID No",
        "fieldName": "epc",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "string"
      },
      {
        "header": "Country of MFR",
        "fieldName": "CountryofOrigin",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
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
      {
        "header": "View Image",
        "fieldName": "viewimage",
        "fieldType": "imageUpload",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
    ],
    
    mandatoryColumns: [
      'Location Name',
      'Item No',
      'Product No',
      'Description',
      'Unit Cost',
      'Unit Weight',
      'Dimensions',
      'Harmonized Code',
      'Status',
      'Country of MFR',
      'View Image'

    ],
    thumbnailDetails: {
      Title: 'Products',
      buttonName: 'Add Product',
      totalCountLabel: 'Total Products',
      splitBtnOptions:[{name:"importProducts",label:'Import Products'}]
    },
    requiredMasterFormData: {
        LocationId: "Location ID",
        ItemNo: "Item No",
        ProductNo: "Product No",
        Description: "Description",
        Quantity: "Quantity",
        UnitCost: 'Unit Cost',
        UnitWeight: 'Unit Weight',
        Dimension: 'Dimensions',
        HTSCode: 'Harmonized Code',
        CountryofOrigin: "Country of MFR",
        Currency: "Currency",
        UOM: "UOM",
        IsActive: "Status"
      },
    formFieldSections: [
      {
        // img: "assets/images/ship.png", label: 'Product', 
        masterFormFields: [
          {
            name: "LocationId",
            label: 'Location ID',
            type: 'dropdown',
            options: [],
            mappedOptionList: 'location',
            optionLabel: 'LocationName',
            optionValue: 'LocationId',
            isActionable:true,
            bindData:false
          },
          {
            name: "ItemNo",
            label: 'Item No',
            type: 'text',
            maxLength: '15'
          },
          {
            name: "ProductNo",
            label: 'Product No',
            type: 'text',
            maxLength: '15'
          },
          {
            name: "Description",
            label: 'Description',
            type: 'text',
            maxLength: '60'
          },
          {
            name: "Quantity",
            label: 'Quantity',
            type: 'number',
            onChangeFlag: true, 
          },
          {
            name: "UnitCost",
            label: 'Unit Cost',
            type: 'number',
            onChangeFlag: true
          },
          {
            name: "UnitWeight",
            label: 'Unit Weight',
            type: 'number',
            onChangeFlag: true
          },
          {
            name: "Dimension",
            label: 'Dimensions (Length X Width X Height)',
            type: 'text',
          },
          {
            name: "HTSCode",
            label: 'Harmonized Code',
            type: 'text',
            maxLength: '10'
          },
          {
            name: "ECCN",
            label: 'ECCN',
            type: 'text',
            maxLength: '10'
          },
          {
            name: "UN",
            label: 'UN No',
            type: 'text',
            maxLength: '10'
          },
          {
            name: "Class",
            label: 'Class',
            type: 'text',
            maxLength: '10'
          },
          {
            name: "NMFC",
            label: 'NMFC',
            type: 'text',
            maxLength: '10'
          },
          // {
          //   name: "Category",
          //   label: 'Category',
          //   type: 'text',
          // },
          {
            name: "CountryofOrigin",
            label: 'Country of MFR',
            type: "dropdown",
            options: [],
            mappedOptionList: "countrylist",
            optionLabel: "name",
            optionValue: "code",
          },
          {
            name: "epc",
            label: 'EPC-RFID No',
            type: 'text',
            maxLength: '30'
          },
          {
            name: "Currency",
            label: 'Currency',
            type: 'text',
            maxLength: '3',
            onChangeFlag: true
          },{
            name: "LicenseNo",
            label: 'License No ',
            type: 'text',
            maxLength: '15'
          },
          // {
          //   name: "StockItemUUID",
          //   label: 'Stock UUID',
          //   type: 'text'
          // },
          // {
          //   name: "Volume",
          //   label: 'Volume',
          //   type: 'text'
          // },
          // {
          //   name: "VolumeUOM",
          //   label: 'Volume UOM',
          //   type: 'text'
          // },
          {
            name: "UOM",
            label: 'UOM',
            options:[{ label: 'LBS', value: 'LB' }, { label: 'KGS', value: 'KG' }],
            type: "dropdown",
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "Upload Image",
            label: 'Upload Image',
            type: "imageUpload",
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "IsActive",
            label: 'Status',
            type: 'inputSwitch',
            cls: 'switchCls switchlabel',
            valueType:'boolean'
          }
        ]
      }],
    popupAddFormHeader: "Add Product",
    popupEditFormHeader: "Update Product",
    popupViewFormHeader: "View Product",
    pageTitle: 'Products',
  }