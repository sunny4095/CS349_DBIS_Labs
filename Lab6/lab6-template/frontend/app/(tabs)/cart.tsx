import React, { useCallback, useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ListRenderItemInfo, FlatList, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import CartItem from '../../components/CartItem';
import { apiCall } from '../../utils/api';

// TODO: Define CartItemData interface
interface CartItemData {
    item_id: number;
    product_id: number;
    name: string;
    quantity: number;
    price: number;
    stock_quantity: number;
    total_price: number;
}

export default function Cart() {
    // TODO: Define state variables (cartItems, totalPrice, loading)
    const [cartItems, setCartItems] = useState<CartItemData[]>([]);
    const [totalPrice, setTotalPrice] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);

    const router = useRouter();

    useFocusEffect(
        useCallback(() => {
            fetchCart();
        }, [])
    );

    const fetchCart = async () => {
        // TODO: Implement fetchCart logic
        // Hint: You'll need to use the apiCall utility and set state
        setLoading(true);
        const data = await apiCall('/display-cart');
        setCartItems(data.cart);
        setTotalPrice(Number(data.totalPrice)||0);
        setLoading(false);
    };

    // Function to handle quantity updates
    const handleUpdateQuantity = async (productId: string | number, newQuantity: number) => {
        // TODO: Implement handleUpdateQuantity logic
        // Hint: This involves calling the API and updating local state
        setLoading(true);

        if (newQuantity === 0) {
            await apiCall('/remove-from-cart', {
                method: 'POST',
                body: {
                    product_id: productId
                }
            });
        } else {
            await apiCall('/update-cart', {
                method: 'POST',
                body: {
                    product_id: productId,
                    quantity: newQuantity
                }
            });
        }

        await fetchCart();
        setLoading(false);
    };

    const renderItem = ({ item }: ListRenderItemInfo<any>) => (
        <CartItem item={item} onUpdateQuantity={handleUpdateQuantity} />
    );

    //
    // if (loading) {
    //  TODO: Handle loading state (return ActivityIndicator)
    // }
    if (loading) {
        return (
            <SafeAreaView edges={['top', 'left', 'right']}>
                <View style={styles.loading}>
                    <ActivityIndicator size="large" />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView edges={['top', 'left', 'right']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.container}
            >
                <Text style={styles.title}>My Cart</Text>

                {/* 
                   TODO: Implement the Cart UI 
                   - Handle empty cart state
                   - Render list of items if cart is not empty
                   - Render footer with total price and checkout button
                */}

                {cartItems.length === 0 ? (
                    <View style={styles.empty}>
                        <Text>Your cart is empty</Text>
                    </View>
                ) : (
                    <>
                        <FlatList
                            data={cartItems}
                            renderItem={renderItem}
                            keyExtractor={(item) => item.product_id.toString()}
                        />

                        <View style={styles.footer}>
                            <Text style={styles.totalText}>
                                Total: ₹{totalPrice.toFixed(2)}
                            </Text>

                            <TouchableOpacity
                                style={styles.checkoutButton}
                                onPress={() => router.push('/checkout')}
                            >
                                <Text style={styles.checkoutText}>Checkout</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                )}
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

// TODO: Define styles
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 15
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15
    },
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    empty: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    footer: {
        paddingTop: 15,
        borderTopWidth: 1,
        borderColor: '#ddd'
    },
    totalText: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 10
    },
    checkoutButton: {
        backgroundColor: '#007AFF',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center'
    },
    checkoutText: {
        color: '#fff',
        fontWeight: '600'
    }
});
