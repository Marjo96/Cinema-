sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, JSONModel, MessageToast, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("cinemaui5.controller.Main", {


        _selectedItem: null,

        onInit: function () {
            this.readCinemaData();
        },

        readCinemaData: function () {
            var oDataModel = this.getOwnerComponent().getModel();
            var oJSON = new JSONModel();
            var that = this;

            oDataModel.read("/CinemaMT", {
                success: function (res) {
                    oJSON.setData(res.results);
                    that.getView().setModel(oJSON, "CinemaDataModel");
                },
                error: function () {
                    MessageToast.show("Error loading data");
                }
            });
        },

            navNext: function (index) {
                this.getOwnerComponent().getRouter().navTo("RouteMovieView", {
                    CinemaID: index
                });
            },
       onListItemPress: function (oEvent) {
        debugger

                let tableCinemaID = oEvent.getSource().getBindingContext("CinemaDataModel").getObject().CinemaID;
                this.navNext(tableCinemaID);
        },
     

        onFilterTable: function () {
            var sID = this.byId("inpCinemaIDFilter").getValue();
            var sName = this.byId("inpCinemaNameFilter").getValue();

            var aFilters = [];

            if (sID) {
                aFilters.push(new Filter("CinemaID", FilterOperator.Contains, sID));
            }
            if (sName) {
                aFilters.push(new Filter("Name", FilterOperator.Contains, sName));
            }

            var oTable = this.byId("_IDGenCinemaTable");
            oTable.getBinding("items").filter(aFilters);
        },

         onSelectRow: function (oEvent) {
            this._selectedItem = oEvent.getParameter("listItem");
        },
        // ------------------------ CREATE -----------------------

        onAddNewRecord: function () {
            if (!this._createDialog) {
                this._createDialog = sap.ui.xmlfragment("cinemaui5.fragments.CreateDialog", this);
                this.getView().addDependent(this._createDialog);
            }

            this._createDialog.open();
        },

        onCreateNewCinema: function () {
            var oDataModel = this.getOwnerComponent().getModel();
            var that = this;

            var payload = {
                CinemaID: sap.ui.getCore().byId("cinemaIDInput").getValue(),
                Name: sap.ui.getCore().byId("cinemaNameInput").getValue(),
                City: sap.ui.getCore().byId("cinemaCityInput").getValue(),
                Address: sap.ui.getCore().byId("cinemaAddressInput").getValue(),
                Phone: sap.ui.getCore().byId("cinemaPhoneInput").getValue()
            };

            oDataModel.create("/CinemaMT", payload, {
                success: function () {
                    that._createDialog.close();
                    that.readCinemaData();
                    MessageToast.show("Cinema created!");
                },
                error: function () {
                    MessageToast.show("Error creating cinema");
                }
            });
        },

        onCancelCreate: function () {
            this._createDialog.close();
        },

        // ------------------------ UPDATE -----------------------
    onUpdate: function () {
        debugger
    var oTable = this.byId("_IDGenCinemaTable");
    var oSelectedItem = oTable.getSelectedItem();

    if (!oSelectedItem) {
        sap.m.MessageToast.show("Select a cinema first!");
        return;
    }

    var oData = oSelectedItem.getBindingContext("CinemaDataModel").getObject();

    if (!this.oUpdateDialog) {
        this.loadFragment({
            name: "cinemaui5.fragments.UpdateDialog"
        }).then(function(oDialog) {
            this.oUpdateDialog = oDialog;
            this.getView().addDependent(this.oUpdateDialog); // <-- the key

            this.byId("cinemaIDInputUpd").setValue(oData.CinemaID);
            this.byId("cinemaNameInputUpd").setValue(oData.Name);
            this.byId("cinemaCityInputUpd").setValue(oData.City);
            this.byId("cinemaAddressInputUpd").setValue(oData.Address);
            this.byId("cinemaPhoneInputUpd").setValue(oData.Phone);

            this.oUpdateDialog.open();
        }.bind(this));
    } else {
        this.byId("cinemaIDInputUpd").setValue(oData.CinemaID);
        this.byId("cinemaNameInputUpd").setValue(oData.Name);
        this.byId("cinemaCityInputUpd").setValue(oData.City);
        this.byId("cinemaAddressInputUpd").setValue(oData.Address);
        this.byId("cinemaPhoneInputUpd").setValue(oData.Phone);

        this.oUpdateDialog.open();
    }
},

onUpdateRecord: function () {
    
    var oView = this.getView();
    var oDataModel = this.getOwnerComponent().getModel();

    var sCinema = this.byId("cinemaIDInputUpd").getValue().trim();
    var sName = this.byId("cinemaNameInputUpd").getValue().trim();
    var sCity = this.byId("cinemaCityInputUpd").getValue().trim();
    var sAddress = this.byId("cinemaAddressInputUpd").getValue().trim();
    var sPhone = this.byId("cinemaPhoneInputUpd").getValue().trim();

    var oPayload = {
        CinemaID: sCinema,
        Name: sName,
        City: sCity,
        Address: sAddress,
        Phone: sPhone
    };


    oDataModel.callFunction("/modifyCinema", {
        method: "POST",
        urlParameters: oPayload,
        success: function () {
            oView.setBusy(false);
            sap.m.MessageToast.show("Cinema updated via RAP action");
             this.byId("UpdateDialog").close();
    
            this.readCinemaData(); // ose metoda tjetër për refresh
        }.bind(this),
        error: function (oError) {
             oView.setBusy(false);
                    sap.m.MessageBox.error("Update failed ");
                    console.error(oError);
        }.bind(this)
    });
},
       onDelete: function () {
        debugger
            var oTable = this.byId("_IDGenCinemaTable");
            var oSelectedItem = oTable.getSelectedItem();

            if (!oSelectedItem) {
                sap.m.MessageToast.show(" Please select one Cinema to delete");
                return;
            }

            var oData = oSelectedItem.getBindingContext("CinemaDataModel").getObject();

            if (!this.oDeleteDialog) {
                this.loadFragment({
                    name: "cinemaui5.fragments.DeleteDialog"
                }).then(function (oDialog) {
                    this.oDeleteDialog = oDialog;
                    this.getView().addDependent(this.oDeleteDialog);

                    this.byId("cinemaIDInput1").setValue(oData.CinemaID);
                    this.byId("cinemaNameInput1").setValue(oData.Name);
                    this.byId("cinemaCityInput1").setValue(oData.City);
                    this.byId("cinemaAddressInput1").setValue(oData.Address);
                    this.byId("cinemaPhoneInput1").setValue(oData.Phone);

                    this.oDeleteDialog.open();
                }.bind(this));
            } else {
                this.byId("cinemaIDInput1").setValue(oData.CinemaID);
                this.byId("cinemaNameInput1").setValue(oData.Name);
                this.byId("cinemaCityInput1").setValue(oData.City);
                this.byId("cinemaAddressInput1").setValue(oData.Address);
                this.byId("cinemaPhoneInput1").setValue(oData.Phone);

                this.oDeleteDialog.open();
            }
        },

        ondeleteRecord: function () {
            debugger
            var oView = this.getView();
            var oDataModel = this.getOwnerComponent().getModel();

            var sCinemaId = this.byId("cinemaIDInput1").getValue().trim();


            var oPayload = {
                CinemaID: sCinemaId,

            };

            oDataModel.callFunction("/deleteCinema", {
                method: "POST",
                urlParameters: oPayload,
                success: function () {
                    debugger
                    oView.setBusy(false);
                    sap.m.MessageToast.show("Cinema deleted RAP action ");
                    this.byId(".deleteDialog").close();
                   this.readCinema();
                }.bind(this),
                error: function (oError) {
                    oView.setBusy(false);
                    sap.m.MessageBox.error("Deleted failed ");
                    console.error(oError);
                }
            });
        },
            onCancelRecord: function () {
            var oDialog = this.byId("updateDialog");
            if (oDialog) {
                oDialog.close();
            }
        }  ,    
        readCinema: function () {
             var oModel = this.getOwnerComponent().getModel(); 
             var oTable = this.byId("_IDGenCinemaTable");
              var oBinding = oTable.getBinding("items"); // Refresh OData binding
               if (oBinding) { oBinding.refresh(true);
                }
             },
    });
});
