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
}

export default function Cart() {
    // TODO: Define state variables (cartItems, totalPrice, loading)
    const [cartItems,setCartItems]=useState<CartItemData[]>([]);
    const [totalPrice, setTotalPrice] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(true);

    const router = useRouter();

    useFocusEffect(
        useCallback(() => {
            fetchCart();
        }, [])
    );

    const fetchCart = async () => {
        // TODO: Implement fetchCart logic
        // Hint: You'll need to use the apiCall utility and set state
        try{
            setLoading(true);
            const res=await apiCall('/display-cart',{method:'GET'});
            setCartItems(res.cart || []);
            
            setTotalPrice(res.totalPrice || 0);
            setTotalPrice(parseFloat(res.totalPrice));
        }
        catch(error){
            console.log("Error fetching cart:",error);
        }
        finally{
            setLoading(false);
        }
    };

    // Function to handle quantity updates
    const handleUpdateQuantity = async (productId: string | number, newQuantity: number) => {
        // TODO: Implement handleUpdateQuantity logic
        // Hint: This involves calling the API and updating local state
        try{
            if(newQuantity==0){
                await apiCall('/remove-from-cart',{method:'POST',
                    body:JSON.stringify({
                         product_id:productId,
                        quantity:newQuantity
                    })
                });
            }
            fetchCart();
        }
        catch(error){
            console.log("error updating cart:",error);
        }
    };

    const renderItem = ({ item }: ListRenderItemInfo<any>) => (
        <CartItem item={item} onUpdateQuantity={handleUpdateQuantity} />
    );

    //
    if (loading) {
     //TODO: Handle loading state (return ActivityIndicator)
     return (
        <View style={styles.center}>
            <ActivityIndicator size="large" />
        </View>
     );
    }

    return (
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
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
                    <View style={styles.center}>
                        <Text>Your cart is empty</Text>
                    </View>
                ) : (
                    <>
                        <FlatList
                            data={cartItems}
                            keyExtractor={(item) => item.product_id.toString()}
                            renderItem={renderItem}
                        />

                        <View style={styles.footer}>
                            <Text style={styles.total}>
                                Total: ₹{totalPrice.toFixed(2)}
                            </Text>

                            <TouchableOpacity
                                style={styles.checkoutButton}
                                onPress={() => router.push('/checkout')}
                            >
                                <Text style={styles.checkoutText}>
                                    Proceed to Checkout
                                </Text>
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
        backgroundColor: '#f5f5f5'
    },

    title: {
        fontSize: 22,
        fontWeight: 'bold',
        margin: 15
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    footer: {
        padding: 20,
        borderTopWidth: 1,
        
        borderColor: '#ddd'
    },

    total: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
         textAlign: 'right',
    },

    checkoutButton: {
        backgroundColor: '#007bff',
        padding: 15,
        borderRadius: 6,
        alignItems: 'center'
    },

    checkoutText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16
    }

});
