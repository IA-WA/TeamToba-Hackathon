from django.db.models import Sum, Count
from .models import SalesTransaction

class HistoricalAnalyticsService:
    def get_aggregated_metrics(self, start_date, end_date, metrics, branches):
        queryset = self._get_base_queryset(start_date, end_date, branches)
        
        response_payload = {
            "metadata": {
                "start_date": str(start_date),
                "end_date": str(end_date),
                "locations": branches,
                "metrics": metrics
            },
            "data": {}
        }

        if "total_sales" in metrics:
            response_payload["data"]["total_sales"] = self._get_total_sales(queryset)

        if "sales_by_province" in metrics:
            response_payload["data"]["sales_by_province"] = self._get_sales_by_province(queryset)

        if "sales_by_location" in metrics:
            response_payload["data"]["sales_by_location"] = self._get_sales_by_location(queryset)

        if "top_items" in metrics:
            response_payload["data"]["top_items"] = self._get_top_items(queryset)

        return response_payload

    def _get_base_queryset(self, start_date, end_date, branches):
        queryset = SalesTransaction.objects.filter(
            transaction_date__range=[start_date, end_date]
        )
        
        if branches:
            has_all = False
            for branch in branches:
                if str(branch).lower() == "all":
                    has_all = True
                    break
                    
            if not has_all:
                queryset = queryset.filter(location__in=branches)
                
        return queryset

    def _get_total_sales(self, queryset):
        result_dict = queryset.aggregate(total=Sum('total_spent'))
        total_value = result_dict['total']
        
        if total_value is None:
            return 0.0
        else:
            return float(total_value)

    def _get_sales_by_province(self, queryset):
        database_results = queryset.values('province').annotate(
            total_sales=Sum('total_spent'),
            transaction_count=Count('id')
        )
        
        final_list = []
        for item in database_results:
            sales = item["total_sales"]
            if sales is None:
                sales = 0.0
            else:
                sales = float(sales)
                
            data_dict = {
                "province": item["province"], 
                "total_sales": sales,
                "transactions": item["transaction_count"]
            }
            final_list.append(data_dict)
            
        return final_list

    def _get_sales_by_location(self, queryset):
        database_results = queryset.values('location').annotate(
            total_sales=Sum('total_spent'),
            transaction_count=Count('id')
        ).order_by('-total_sales')
        
        final_list = []
        for item in database_results:
            sales = item["total_sales"]
            if sales is None:
                sales = 0.0
            else:
                sales = float(sales)
                
            data_dict = {
                "location": item["location"], 
                "total_sales": sales,
                "transactions": item["transaction_count"]
            }
            final_list.append(data_dict)
            
        return final_list

    def _get_top_items(self, queryset):
        database_results = queryset.values('item').annotate(
            total_sales=Sum('total_spent'),
            total_quantity=Sum('quantity')
        ).order_by('-total_sales')[:10]
        
        final_list = []
        for item in database_results:
            sales = item["total_sales"]
            if sales is None:
                sales = 0.0
            else:
                sales = float(sales)
                
            quantity = item["total_quantity"]
            if quantity is None:
                quantity = 0.0
            else:
                quantity = float(quantity)
                
            data_dict = {
                "item": item["item"],
                "total_sales": sales,
                "quantity_sold": quantity
            }
            final_list.append(data_dict)
            
        return final_list