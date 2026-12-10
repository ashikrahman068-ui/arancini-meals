import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import SuburbChecker from "@/components/delivery/SuburbChecker";
import { SUBURBS, DELIVERY_DAYS, DELIVERY_WINDOWS, ORDER_CUTOFF } from "@/lib/delivery";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from "@/lib/pricing";
import { PLAN_DELIVERY_FEE } from "@/lib/plans";

const DETAILS = [
  { label: "Delivery days", value: DELIVERY_DAYS || "To be confirmed" },
  { label: "Delivery time windows", value: DELIVERY_WINDOWS.join(" · ") },
  { label: "Delivery fee", value: `$${DELIVERY_FEE.toFixed(2)} per order, or $${PLAN_DELIVERY_FEE} per delivery on a plan` },
  { label: "Free delivery", value: `On orders of $${FREE_DELIVERY_THRESHOLD} or more` },
  { label: "Pickup", value: "Free from 377 Enmore Road, Marrickville NSW 2204, on your scheduled delivery day" },
  { label: "Weekly order cutoff", value: ORDER_CUTOFF },
];

export default function DeliveryAreas() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Delivery Areas</h1>
      <p className="text-lg text-gray-600 mb-10">
        We prepare every meal fresh from our kitchen at 377 Enmore Road, Marrickville, and deliver
        across Sydney's Inner West. Free pickup from our kitchen is also available.
      </p>

      <SuburbChecker />

      <h2 className="text-2xl font-semibold text-gray-900 mb-4">Delivery details</h2>
      <dl className="grid sm:grid-cols-2 gap-4 mb-10">
        {DETAILS.map((item) => (
          <div key={item.label} className="p-5 bg-green-50 rounded-xl border border-green-100">
            <dt className="text-sm font-semibold text-green-800 mb-1">{item.label}</dt>
            <dd className="text-gray-800">{item.value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="text-2xl font-semibold text-gray-900 mb-4">Suburbs we currently serve</h2>
      <div className="flex flex-wrap gap-2 mb-10">
        {SUBURBS.map((suburb) => (
          <span
            key={suburb.name}
            className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 shadow-sm"
          >
            {suburb.name} {suburb.postcode}
          </span>
        ))}
      </div>

      <p className="text-sm text-gray-500 mb-10">
        Don't see your suburb? We're expanding our delivery zone regularly.{" "}
        <Link to={createPageUrl("Contact")} className="text-green-600 hover:underline">
          Get in touch
        </Link>{" "}
        and we'll let you know when we reach you.
      </p>

      <div className="flex flex-wrap gap-4">
        <Link
          to={createPageUrl("Meals")}
          className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          Browse Our Meals
        </Link>
        <Link
          to={createPageUrl("Subscriptions")}
          className="inline-block border border-green-600 text-green-700 px-6 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors"
        >
          View Subscription Plans
        </Link>
      </div>
    </div>
  );
}