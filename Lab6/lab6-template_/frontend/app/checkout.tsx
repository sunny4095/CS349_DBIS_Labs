import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { apiCall } from '../utils/api';

export default function Checkout() {
    // TODO: Define state variables (address, loading)
    const [address, setAddress] = useState({
        street: '',
        city: '',
        state: '',
        pincode: ''
    });
    const [loading, setLoading] = useState(false);
    
    const router = useRouter();

    const placeOrder = async () => {
        // TODO: Implement placeOrder
        // 1. Validate that all address fields are filled
        // 2. Call API '/place-order' with address data
        // 3. On success, show alert and navigate to home ('/(tabs)')
        if (!address.street || !address.city || !address.state || !address.pincode) {
            Alert.alert("Error", "Please fill all address fields");
            return;
        }

        try {
            setLoading(true);
            await apiCall('/place-order', {method:'POST',body:JSON.stringify( address)});
            Alert.alert(
                "Success",
                "Order placed successfully!",
                [
                    {
                        text: "OK",
                        onPress: () => router.replace('/(tabs)')
                    }
                ]
            );

        } catch (error) {
            console.log("Order error:", error);
            Alert.alert("Error", "Failed to place order");
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.container}>
            <Stack.Screen options={{ title: 'Checkout', headerShown: true, headerBackTitle: 'Back' }} />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.container}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <Text style={styles.title}>Shipping Address</Text>

                    {/* 
                        TODO: Implement Shipping Address Form 
                        1. Create TextInput for Street
                        2. Create TextInput for City
                        3. Create a Row with TextInputs for State and Pincode
                        4. Bind all inputs to the address state
                    */}
                    {/* <View>
                        <Text>Implement Street Input</Text>
                    </View>
                    <View>
                        <Text>Implement City Input</Text>
                    </View> */}
                     <TextInput
                        style={styles.input}
                        placeholder="Street"
                        value={address.street}
                        onChangeText={(text) =>
                            setAddress({ ...address, street: text })
                        }
                    />

                    {/* City */}
                    <TextInput
                        style={styles.input}
                        placeholder="City"
                        value={address.city}
                        onChangeText={(text) =>
                            setAddress({ ...address, city: text })
                        }
                    />
                    <View style={styles.row}>

                        <TextInput
                            style={[styles.input, styles.halfInput]}
                            placeholder="State"
                            value={address.state}
                            onChangeText={(text) =>
                                setAddress({ ...address, state: text })
                            }
                        />

                        <TextInput
                            style={[styles.input, styles.halfInput]}
                            placeholder="Pincode"
                            keyboardType="numeric"
                            value={address.pincode}
                            onChangeText={(text) =>
                                setAddress({ ...address, pincode: text })
                            }
                        />

                    </View>

                    {/* 
                        TODO: Implement Place Order Button
                        1. Create a TouchableOpacity
                        2. Call placeOrder on press
                        3. Disable button while loading
                        4. Show 'Placing Order...' text when loading
                    */}
                    {/* <View>
                        <Text>Implement Place Order Button</Text>
                        
                    </View> */}
                    <TouchableOpacity
                        style={styles.button}
                        onPress={placeOrder}
                        disabled={loading}
                    >
                        <Text style={styles.buttonText}>
                            {loading ? "Placing Order..." : "Place Order"}
                        </Text>
                    </TouchableOpacity>

                </ScrollView>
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

    content: {
        padding: 20
    },

    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20
    },

    input: {
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 6,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#ddd'
    },

    row: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },

    halfInput: {
        width: '48%'
    },

    button: {
        backgroundColor: '#007bff',
        padding: 15,
        borderRadius: 6,
        alignItems: 'center',
        marginTop: 10
    },

    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16
    }

});
