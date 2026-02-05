/**
 * Order History Page
 * Displays list of all user orders
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DataTable,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  Button,
  Tag,
  Loading,
  Select,
  SelectItem,
} from '@carbon/react';
import { View } from '@carbon/icons-react';
import { useOrders } from '../contexts/OrderContext';
import type { OrderStatus } from '../types';
import './OrderHistoryPage.scss';

const getStatusTagType = (status: OrderStatus): 'red' | 'green' | 'blue' | 'gray' | 'purple' => {
  switch (status) {
    case 'DELIVERED':
      return 'green';
    case 'SHIPPED':
      return 'blue';
    case 'PROCESSING':
    case 'PAID':
      return 'purple';
    case 'CANCELLED':
    case 'REFUNDED':
      return 'red';
    default:
      return 'gray';
  }
};

export const OrderHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { orders, fetchOrders, isLoading } = useOrders();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const status = statusFilter === 'all' ? undefined : (statusFilter as OrderStatus);
    fetchOrders(status);
  }, [statusFilter, fetchOrders]);

  const headers = [
    { key: 'orderNumber', header: 'Order Number' },
    { key: 'date', header: 'Date' },
    { key: 'status', header: 'Status' },
    { key: 'items', header: 'Items' },
    { key: 'total', header: 'Total' },
    { key: 'actions', header: 'Actions' },
  ];

  const rows = orders.map((order) => ({
    id: order.id,
    orderNumber: order.id.slice(0, 8).toUpperCase(),
    date: new Date(order.createdAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
    status: order.status,
    items: order.items.length,
    total: `${order.currency} ${Number(order.totalAmount).toFixed(2)}`,
    actions: order.id,
  }));

  if (isLoading && orders.length === 0) {
    return (
      <div className="order-history">
        <div className="order-history__loading">
          <Loading description="Loading orders..." withOverlay={false} />
        </div>
      </div>
    );
  }

  return (
    <div className="order-history">
      <div className="order-history__container">
        <div className="order-history__header">
          <h1 className="order-history__title">Order History</h1>
          <Select
            id="status-filter"
            labelText="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="order-history__filter"
          >
            <SelectItem value="all" text="All Orders" />
            <SelectItem value="PENDING" text="Pending" />
            <SelectItem value="PAID" text="Paid" />
            <SelectItem value="PROCESSING" text="Processing" />
            <SelectItem value="SHIPPED" text="Shipped" />
            <SelectItem value="DELIVERED" text="Delivered" />
            <SelectItem value="CANCELLED" text="Cancelled" />
          </Select>
        </div>

        {orders.length === 0 ? (
          <div className="order-history__empty">
            <h3>No orders found</h3>
            <p>You haven't placed any orders yet.</p>
            <Button onClick={() => navigate('/')}>Start Shopping</Button>
          </div>
        ) : (
          <DataTable rows={rows} headers={headers}>
            {({ rows, headers, getTableProps, getHeaderProps, getRowProps }) => (
              <Table {...getTableProps()} className="order-history__table">
                <TableHead>
                  <TableRow>
                    {headers.map((header) => (
                      <TableHeader {...getHeaderProps({ header })} key={header.key}>
                        {header.header}
                      </TableHeader>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow {...getRowProps({ row })} key={row.id}>
                      {row.cells.map((cell) => {
                        if (cell.info.header === 'status') {
                          return (
                            <TableCell key={cell.id}>
                              <Tag type={getStatusTagType(cell.value as OrderStatus)}>
                                {cell.value}
                              </Tag>
                            </TableCell>
                          );
                        }
                        if (cell.info.header === 'actions') {
                          return (
                            <TableCell key={cell.id}>
                              <Button
                                kind="ghost"
                                size="sm"
                                renderIcon={View}
                                onClick={() => navigate(`/orders/${cell.value}`)}
                              >
                                View Details
                              </Button>
                            </TableCell>
                          );
                        }
                        return <TableCell key={cell.id}>{cell.value}</TableCell>;
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </DataTable>
        )}
      </div>
    </div>
  );
};

// Made with Bob