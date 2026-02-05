import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font, pdf } from '@react-pdf/renderer';

// Register fonts (using standard fonts for now, optionally add custom fonts later)
/*
Font.register({
  family: 'Open Sans',
  src: 'https://fonts.gstatic.com/s/opensans/v17/mem8YaGs126MiZpBA-UFVZ0e.ttf'
});
*/

const styles = StyleSheet.create({
    page: {
        padding: 30,
        backgroundColor: '#ffffff',
        fontFamily: 'Helvetica',
    },
    header: {
        marginBottom: 20,
        textAlign: 'center',
        borderBottomWidth: 2,
        borderBottomColor: '#333',
        paddingBottom: 10,
    },
    restaurantName: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 5,
        textTransform: 'uppercase',
    },
    title: {
        fontSize: 18,
        marginBottom: 5,
        color: '#444',
    },
    date: {
        fontSize: 12,
        color: '#666',
    },
    section: {
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        backgroundColor: '#f0f0f0',
        padding: 5,
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    dishContainer: {
        marginBottom: 8,
        paddingLeft: 10,
    },
    dishName: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    dishDesc: {
        fontSize: 10,
        color: '#555',
        fontStyle: 'italic',
    },
    footer: {
        marginTop: 30,
        borderTopWidth: 1,
        borderTopColor: '#ccc',
        paddingTop: 10,
        textAlign: 'center',
        fontSize: 10,
        color: '#888',
    },
    price: {
        marginTop: 5,
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'right',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    }
});

interface MenuContent {
    primeros: { nombre: string; descripcion?: string }[];
    segundos: { nombre: string; descripcion?: string }[];
    postres: { nombre: string; descripcion?: string }[];
    bebidas: string[];
}

interface MenuPdfProps {
    restaurantName: string;
    date: string;
    type: string;
    content: MenuContent;
    price?: string;
}

const MenuDocument = ({ restaurantName, date, type, content, price }: MenuPdfProps) => (
    <Document>
        <Page size="A4" style={styles.page}>
            <View style={styles.header}>
                <Text style={styles.restaurantName}>{restaurantName}</Text>
                <Text style={styles.title}>Menú del Día</Text>
                <Text style={styles.date}>{new Date(date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Primeros Platos</Text>
                {content.primeros.map((dish, i) => (
                    <View key={i} style={styles.dishContainer}>
                        <Text style={styles.dishName}>• {dish.nombre}</Text>
                        {dish.descripcion ? <Text style={styles.dishDesc}>{dish.descripcion}</Text> : null}
                    </View>
                ))}
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Segundos Platos</Text>
                {content.segundos.map((dish, i) => (
                    <View key={i} style={styles.dishContainer}>
                        <Text style={styles.dishName}>• {dish.nombre}</Text>
                        {dish.descripcion ? <Text style={styles.dishDesc}>{dish.descripcion}</Text> : null}
                    </View>
                ))}
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Postres</Text>
                {content.postres.map((dish, i) => (
                    <View key={i} style={styles.dishContainer}>
                        <Text style={styles.dishName}>• {dish.nombre}</Text>
                        {dish.descripcion ? <Text style={styles.dishDesc}>{dish.descripcion}</Text> : null}
                    </View>
                ))}
            </View>

            {content.bebidas && content.bebidas.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Bebida y Pan</Text>
                    <Text style={{ fontSize: 10, paddingLeft: 10 }}>Incluye: {content.bebidas.join(', ')} y Pan.</Text>
                </View>
            )}

            <View style={styles.footer}>
                <Text>IVA Incluido. Consulte alérgenos al personal.</Text>
                {price && <Text style={styles.price}>Precio: {price}</Text>}
            </View>
        </Page>
    </Document>
);

export const generateMenuPdf = async (data: MenuPdfProps) => {
    const blob = await pdf(<MenuDocument {...data} />).toBlob();
    return blob;
};
