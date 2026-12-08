import { useEffect } from "react";
import { useDispatch } from "react-redux";
import Header from "./Header";
import MiniSummary from "./dashboard-components/MiniSummary";
import TopSellingProducts from "./dashboard-components/TopSellingProducts";
import Stats from "./dashboard-components/Stats";
import MonthlySalesChart from "./dashboard-components/MonthlySalesChart";
import OrdersChart from "./dashboard-components/OrdersChart";
import TopProductsChart from "./dashboard-components/TopProductsChart";
import PlatformEarnings from "./dashboard-components/PlatformEarnings";
import CommissionReport from "./dashboard-components/CommissionReport";
import { fetchPlatformEarnings } from "../store/slices/adminSlice";

const Dashboard = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchPlatformEarnings());
  }, [dispatch]);

  return (
    <main className="w-full p-[10px] pl-[10px]">
      <div className="flex-1 md:p-6">
        <Header />
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="font-semibold text-gray-400">Check The sale and Value</p>
        <Stats />

        <div className="mt-6">
          <PlatformEarnings />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <MonthlySalesChart />
          <OrdersChart />
          <TopProductsChart />
        </div>

        <div className="mt-6">
          <CommissionReport />
        </div>

        <div className="grid grid-cols-1 gap-6 py-4 xl:grid-cols-3">
          <TopSellingProducts />
          <div className="">
            <MiniSummary />
          </div>
        </div>
      </div>
    </main>
  );
};

export default Dashboard;