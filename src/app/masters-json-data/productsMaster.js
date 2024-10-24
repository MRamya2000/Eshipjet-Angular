export const productsMaster = {
    configKey: 'products',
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
        "header": "Unit Price",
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
        "header": "Dimension",
        "fieldName": "Dimension",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "HTS Code",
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
        "header": "Category",
        "fieldName": "Category",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Is Serial",
        "fieldName": "IsSerial",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Is DG",
        "fieldName": "IsDG",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Is Batch",
        "fieldName": "IsBatch",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Is Stackable",
        "fieldName": "IsStackable",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Batch ID",
        "fieldName": "BatchNo",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "string"
      },
      {
        "header": "Stock UUID",
        "fieldName": "StockItemUUID",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "string"
      },
      {
        "header": "Volume",
        "fieldName": "Volume",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "string"
      },
      {
        "header": "Volume UoM",
        "fieldName": "VolumeUoM",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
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
        "header": "Status",
        "fieldName": "IsActive",
        "fieldType": "inputSwitch",
        "editable": false,
        "visible": true,
        "datatype": "string"
      }
    ],
    
    mandatoryColumns: [
      'LocationId',
      'Name',
      'ItemNo',
      'ProductNo',
      'Description',
      'UnitCost',
      'UnitWeight',
      'Dimension',
      'HTSCode',
      'ECCN',
      'UN',
      'Class',
      'NMFC',
      'Category',
      'IsSerial',
      'IsDG',
      'IsBatch',
      'IsStackable',
      'epc',
      'IsActive',
    ],
    thumbnailDetails: {
      Title: 'Products',
      buttonName: 'Add Product',
      totalCountLabel: 'Total Products',
      splitBtnOptions:[{name:"importProducts",label:'Import Products'}]
    },
    requiredMasterFormData: {
        'LocationId':"Location ID",
        'ItemNo': "Item No",
        'Description': "Description"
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
          },
          {
            name: "ProductNo",
            label: 'Product No',
            type: 'text',
          },
          {
            name: "Description",
            label: 'Description',
            type: 'text',
            maxLength: '50'
          },
          {
            name: "Quantity",
            label: 'Quantity',
            type: 'number',
          },
          {
            name: "UnitCost",
            label: 'Unit Cost',
            type: 'text',
          },
          {
            name: "UnitWeight",
            label: 'Unit Weight',
            type: 'text',
          },
          {
            name: "Dimension",
            label: 'Dimension',
            type: 'text',
          },
          {
            name: "HTSCode",
            label: 'HTSCode',
            type: 'text',
          },
          {
            name: "ECCN",
            label: 'ECCN',
            type: 'text',
          },
          {
            name: "UN",
            label: 'UN No',
            type: 'text',
          },
          {
            name: "Class",
            label: 'Class',
            type: 'text',
          },
          {
            name: "NMFC",
            label: 'NMFC',
            type: 'text',
          },
          {
            name: "Category",
            label: 'Category',
            type: 'text',
          },
          {
            name: "epc",
            label: 'EPC-RFID No',
            type: 'text'
          },
          {
            name: "StockItemUUID",
            label: 'Stock UUID',
            type: 'text'
          },
          {
            name: "Volume",
            label: 'Volume',
            type: 'text'
          },
          {
            name: "VolumeUoM",
            label: 'Volume UoM',
            type: 'text'
          },
          {
            name: "UOM",
            label: 'UoM',
            type: 'text'
          },
          {
            name: "IsActive",
            label: 'Status',
            type: 'inputSwitch',
            cls: 'switchCls switchlabel',
            valueType:'boolean'
          },
          {
            name: "IsSerial",
            label: 'Is Serial',
            type: 'checkbox',
            cls: 'switchCls col pl-0',
            valueType:'boolean'
          },
          {
            name: "IsDG",
            label: 'Is DG',
            type: 'checkbox',
            cls: 'switchCls col pr-0',
            valueType:'boolean'
          },
          {
            name: "IsBatch",
            label: 'Is Batch',
            type: 'checkbox',
            cls: 'switchCls col pl-0',
            valueType:'boolean'
          },
          {
            name: "IsStackable",
            label: 'Is Stackable',
            type: 'checkbox',
            cls: 'switchCls col',
            valueType:'boolean'
          }
        ]
      }],
    popupAddFormHeader: "Add Product",
    popupEditFormHeader: "Update Product",
    pageTitle: 'Products',
  }