sap.ui.define([
   "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    "sap/ui/core/Fragment"
], function (Controller, MessageBox, JSONModel, Filter, FilterOperator, Fragment) {
        "use strict";

  return Controller.extend("cinemaui5.controller.Movie", {
    
       onInit: function() {
        debugger
            this.getOwnerComponent().getRouter().getRoute("RouteMovieView").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function(oEvent) {
            debugger
           
            const sCinemaID = oEvent.getParameter("arguments").CinemaID;
            console.log("CinemaID received:", sCinemaID);

            if (!sCinemaID) {
                MessageToast.show("No CinemaID provided");
                return;
            }

            this._loadMoviesByCinema(sCinemaID);
        },

        _loadMoviesByCinema: function(sCinemaID) {
            debugger
            const oODataModel = this.getOwnerComponent().getModel();
            const that = this;
            const aFilters = [new Filter("CinemaID", FilterOperator.EQ, sCinemaID)];
            const oMovieModel = new JSONModel();

            oODataModel.read("/MovieMT", {
                filters: aFilters,
                success: function(oData) {
                    console.log("Movies for CinemaID", sCinemaID, ":", oData.results);
                    oMovieModel.setData(oData.results);
                    that.getView().setModel(oMovieModel, "MovieDataModel");
                },
                error: function(err) {
                    console.error(err);
                    MessageToast.show("Error loading movies");
                }
            });
        }

  });
});