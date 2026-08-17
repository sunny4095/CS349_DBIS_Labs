import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { apiCall } from '../utils/api';

// TODO: Define interfaces for CartItemData and CartItemProps
interface CartItemData {
    item_id: number;
    product_id: number;
    name: string;
    quantity: number;
    price: number;
    stock_quantity: number;
    total_price: number;
}

interface CartItemProps {
    item: CartItemData;
    onUpdateQuantity: (productId: number, quantity: number) => void;
}

const CartItem = ({ item, onUpdateQuantity }: CartItemProps) => {

    const updateQuantity = async (quantity: number) => {
        await apiCall('/update-cart', {
            method: 'POST',
            body: {
                product_id: item.product_id,
                quantity: quantity
            }
        });

        onUpdateQuantity(item.product_id, quantity);
    };

    return (
        <View style={styles.card}>
            {/* 
                TODO: Implement the CartItem UI
                
                Hints:
                1. Define and use styles (card, itemInfo, productName, etc.)
                2. Display product name and price
                3. Create a quantity control section with '-' and '+' buttons
                4. Use the onUpdateQuantity prop to handle quantity changes
                   - Decrease: Math.max(0, item.quantity - 1)
                   - Increase: item.quantity + 1
                5. Display the total for this item (price * quantity)
                   - Use toFixed(2) for formatting
            */}

            <View style={styles.itemInfo}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.price}>₹{item.price}</Text>
                <Text style={styles.stock}>Stock: {item.stock_quantity}</Text>
            </View>

            <View style={styles.quantityContainer}>
                <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => updateQuantity(Math.max(0, item.quantity - 1))}
                >
                    <Text style={styles.qtyButtonText}>-</Text>
                </TouchableOpacity>

                <Text style={styles.qtyText}>{item.quantity}</Text>

                <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => updateQuantity(item.quantity + 1)}
                >
                    <Text style={styles.qtyButtonText}>+</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.total}>
                Total: ₹{(item.price * item.quantity).toFixed(2)}
            </Text>
        </View>
    );
};

// TODO: Define styles
const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 15,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    itemInfo: {
        marginBottom: 10,
    },
    productName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    price: {
        fontSize: 14,
        color: '#007AFF',
        marginTop: 2,
    },
    stock: {
        fontSize: 12,
        color: '#888',
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    qtyButton: {
        paddingHorizontal: 15,
        paddingVertical: 8,
    },
    qtyButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#007AFF',
    },
    qtyText: {
        fontSize: 16,
        fontWeight: '600',
        marginHorizontal: 10,
        minWidth: 20,
        textAlign: 'center',
    },
    total: {
        marginTop: 10,
        fontWeight: '600',
        fontSize: 14,
    },
});

export default CartItem;
