jQuery.sap.declare("fin.gl.journalentry.upload.ZFIN_GLJE_UPLDExtension.Component");

// use the load function for getting the optimized preload file if present
sap.ui.component.load({
	name: "fin.gl.journalentry.upload",
	// Use the below URL to run the extended application when SAP-delivered application is deployed on SAPUI5 ABAP Repository
	url: "/sap/bc/ui5_ui5/sap/FIN_GLJE_UPLD"
		// we use a URL relative to our own component
		// extension application is deployed with customer namespace
});

this.fin.gl.journalentry.upload.Component.extend("fin.gl.journalentry.upload.ZFIN_GLJE_UPLDExtension.Component", {
	metadata: {
		manifest: "json",


	//Added by IN16693 to disable 'Post' button
		version: "1.0",
		config: {
			"serviceConfig": {
				// "name": "ZFI_265_DISFIN_STMT_SRV",
				// "serviceUrl": "/sap/opu/odata/sap/ZFI_265_DISFIN_STMT_SRV/"
			}
		},

		customizing: {
			"sap.ui.controllerExtensions": {
				"fin.gl.journalentry.upload.view.Upload": {
					"controllerName": "fin.gl.journalentry.upload.ZFIN_GLJE_UPLDExtension.view.UploadCustom"
				}
			},
			"sap.ui.viewReplacements": {
				"fin.gl.journalentry.upload.view.Posting": {
					"viewName": "fin.gl.journalentry.upload.ZFIN_GLJE_UPLDExtension.view.UploadCustom",
					"type": "XML"
				}
			}
		}
	}
});